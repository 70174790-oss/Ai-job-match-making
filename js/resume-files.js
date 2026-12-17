// Pure-JS client-side Resume File Parser (.docx ZIP+XML, .pdf text stream, .txt) and Resume/Calendar Exporters
window.SkillMatchFiles = (function () {
  async function inflateRaw(u8) {
    if (typeof DecompressionStream === "function") {
      try {
        const ds = new DecompressionStream("deflate-raw");
        const writer = ds.writable.getWriter();
        writer.write(u8);
        writer.close();
        const res = await new Response(ds.readable).arrayBuffer();
        return new Uint8Array(res);
      } catch (e) {}
    }
    return null;
  }

  async function inflateZlib(u8) {
    if (typeof DecompressionStream === "function") {
      try {
        const ds = new DecompressionStream("deflate");
        const writer = ds.writable.getWriter();
        writer.write(u8);
        writer.close();
        const res = await new Response(ds.readable).arrayBuffer();
        return new Uint8Array(res);
      } catch (e) {
        if (u8.length > 2) {
          return inflateRaw(u8.slice(2));
        }
      }
    }
    return null;
  }

  // Minimal pure-JS ZIP central/local reader for DOCX word/document.xml
  async function extractDocxText(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const dv = new DataView(arrayBuffer);
    let offset = 0;
    const textChunks = [];
    while (offset + 30 < bytes.length) {
      const sig = dv.getUint32(offset, true);
      if (sig !== 0x04034b50) break;
      const compression = dv.getUint16(offset + 8, true);
      const compSize = dv.getUint32(offset + 18, true);
      const nameLen = dv.getUint16(offset + 26, true);
      const extraLen = dv.getUint16(offset + 28, true);
      const nameBytes = bytes.slice(offset + 30, offset + 30 + nameLen);
      const fileName = new TextDecoder().decode(nameBytes);
      const dataStart = offset + 30 + nameLen + extraLen;
      const dataEnd = compSize > 0 ? dataStart + compSize : dataStart;

      if (fileName === "word/document.xml" || fileName === "word/header1.xml") {
        let xmlBytes = null;
        if (compression === 0) {
          xmlBytes = bytes.slice(dataStart, dataEnd);
        } else if (compression === 8 && compSize > 0) {
          xmlBytes = await inflateRaw(bytes.slice(dataStart, dataEnd));
        }
        if (xmlBytes) {
          const xml = new TextDecoder("utf-8").decode(xmlBytes);
          const cleaned = xml
            .replace(/<\/w:p>/g, "\n")
            .replace(/<\/w:tr>/g, "\n")
            .replace(/<w:tab\/>/g, " ")
            .replace(/<[^>]+>/g, " ")
            .replace(/&amp;/g, "&")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/[ \t]+/g, " ");
          textChunks.push(cleaned);
        }
      }
      if (compSize === 0) break;
      offset = dataEnd;
    }
    return textChunks.join("\n").trim();
  }

  // Pure-JS PDF text extractor supporting uncompressed & FlateDecode streams
  async function extractPdfText(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const raw = new TextDecoder("latin1").decode(bytes);
    const extracted = [];

    // 1. Collect literal text from uncompressed content first
    const grabPdfOperators = (streamText) => {
      const out = [];
      const tjRegex = /\(((?:\\.|[^\\)])*)\)\s*Tj/g;
      let m;
      while ((m = tjRegex.exec(streamText)) !== null) {
        out.push(unescapePdf(m[1]));
      }
      const tjArrRegex = /\[([^\]]+)\]\s*TJ/g;
      while ((m = tjArrRegex.exec(streamText)) !== null) {
        const inner = m[1];
        const partRegex = /\(((?:\\.|[^\\)])*)\)/g;
        let pm;
        let line = "";
        while ((pm = partRegex.exec(inner)) !== null) line += unescapePdf(pm[1]);
        if (line.trim()) out.push(line);
      }
      return out.join(" ");
    };

    function unescapePdf(s) {
      return s
        .replace(/\\n/g, "\n")
        .replace(/\\r/g, " ")
        .replace(/\\t/g, " ")
        .replace(/\\\(/g, "(")
        .replace(/\\\)/g, ")")
        .replace(/\\\\/g, "\\");
    }

    // Scan streams
    let pos = 0;
    while (pos < raw.length) {
      const sIdx = raw.indexOf("stream", pos);
      if (sIdx === -1) break;
      let start = sIdx + 6;
      if (raw[start] === "\r") start++;
      if (raw[start] === "\n") start++;
      const eIdx = raw.indexOf("endstream", start);
      if (eIdx === -1) break;

      const headerWindow = raw.slice(Math.max(0, sIdx - 160), sIdx);
      const chunkBytes = bytes.slice(start, eIdx);
      if (/\/FlateDecode/.test(headerWindow)) {
        const inflated = await inflateZlib(chunkBytes);
        if (inflated) {
          const decoded = new TextDecoder("latin1").decode(inflated);
          const txt = grabPdfOperators(decoded);
          if (txt.trim()) extracted.push(txt);
        }
      } else {
        const txt = grabPdfOperators(raw.slice(start, eIdx));
        if (txt.trim()) extracted.push(txt);
      }
      pos = eIdx + 9;
    }

    let result = extracted.join("\n").replace(/\s{2,}/g, " ").trim();
    if (result.length < 30) {
      // Fallback: readable ASCII runs
      const runs = raw.match(/[A-Za-z0-9@.,:+/\-() ]{12,}/g) || [];
      result = runs.filter(r => !/obj|endobj|FlateDecode|Font|MediaBox/.test(r)).slice(0, 80).join("\n");
    }
    return result;
  }

  async function parseUploadedFile(file) {
    if (!file) return "";
    const name = (file.name || "").toLowerCase();
    if (name.endsWith(".txt") || name.endsWith(".md") || file.type.startsWith("text/")) {
      return await file.text();
    }
    const buf = await file.arrayBuffer();
    if (name.endsWith(".docx")) {
      const txt = await extractDocxText(buf);
      if (txt && txt.length > 15) return txt;
    }
    if (name.endsWith(".pdf")) {
      const txt = await extractPdfText(buf);
      if (txt && txt.length > 15) return txt;
    }
    return new TextDecoder("utf-8", { fatal: false }).decode(new Uint8Array(buf)).replace(/[^\x20-\x7E\n]/g, " ");
  }

  function downloadBlob(filename, content, mime) {
    const blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 150);
  }

  function buildPrintableResumeHtml(profile, tailoredJob) {
    const skills = (profile.skills || []).map(s => typeof s === "string" ? s : s.name);
    const summary = tailoredJob && tailoredJob.tailoredSummary ? tailoredJob.tailoredSummary : profile.summary;
    const exp = profile.experience || [];
    const edu = profile.education || [];
    return `<!doctype html><html><head><meta charset="utf-8"><title>${profile.fullName} - Resume</title>
    <style>
      body{font-family:'Segoe UI',Arial,sans-serif;color:#1f2937;max-width:800px;margin:32px auto;padding:24px;line-height:1.5}
      h1{color:#1f2b7b;margin:0 0 4px;font-size:28px;border-bottom:3px solid #fb246a;padding-bottom:8px}
      .meta{color:#506172;font-size:13px;margin-bottom:18px}
      h2{color:#1f2b7b;font-size:15px;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #e5e7eb;padding-bottom:4px;margin-top:20px}
      .chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
      .chip{background:#f1f4fa;border:1px solid #d7dfef;padding:3px 10px;border-radius:14px;font-size:12px;color:#28395a}
      @media print{body{margin:0}}
    </style></head><body>
      <h1>${profile.fullName}</h1>
      <div class="meta">${profile.targetRole} &bull; ${profile.city} &bull; ${profile.email} &bull; ${profile.phone || "+92-300-0000000"}</div>
      <h2>Professional Summary</h2>
      <p>${summary}</p>
      <h2>Core Skills</h2>
      <div class="chips">${skills.map(s => `<span class="chip">${s}</span>`).join("")}</div>
      <h2>Work Experience (${profile.expYears} Years)</h2>
      ${exp.length ? exp.map(e => `<p><strong>${e.title}</strong> — ${e.company} <em>(${e.duration})</em><br>${e.highlights}</p>`).join("") : "<p>Entry-level / Academic & Project Experience</p>"}
      <h2>Education</h2>
      ${edu.map(ed => `<p><strong>${ed.degree}</strong> — ${ed.institution} (${ed.year || "Completed"}) ${ed.grade ? "• " + ed.grade : ""}</p>`).join("")}
      <h2>Certifications & Languages</h2>
      <p><strong>Certifications:</strong> ${(profile.certifications && profile.certifications.length) ? profile.certifications.join(", ") : "None listed"}<br>
      <strong>Languages:</strong> ${(profile.languages || ["English", "Urdu"]).join(", ")}</p>
    </body></html>`;
  }

  function openPrintResume(profile, tailoredJob) {
    const html = buildPrintableResumeHtml(profile, tailoredJob);
    const win = window.open("", "_blank");
    if (win) {
      win.document.write(html);
      win.document.close();
      setTimeout(() => win.print(), 300);
    } else {
      downloadBlob(`${(profile.fullName || "Resume").replace(/\s+/g, "_")}_Resume.html`, html, "text/html");
    }
  }

  function downloadCandidateResume(candidate) {
    const prof = {
      fullName: candidate.name,
      targetRole: candidate.role,
      city: candidate.city,
      email: candidate.email,
      phone: "+92-300-XXXXXXX",
      expYears: candidate.expYears,
      summary: `${candidate.role} based in ${candidate.city} with ${candidate.expYears} years of experience. Open to ${candidate.workMode} (${candidate.employment}) opportunities; availability: ${candidate.availability}.`,
      skills: candidate.skills,
      experience: candidate.expYears > 0 ? [{ title: candidate.role, company: "Prior Experience", duration: `${candidate.expYears} yrs`, highlights: `Applied ${(candidate.skills || []).join(", ")} in production projects.` }] : [],
      education: [{ degree: candidate.education, institution: candidate.institution, year: "Graduated", grade: "" }],
      certifications: [candidate.certification],
      languages: candidate.languages
    };
    downloadBlob(`${candidate.id}_${candidate.name.replace(/\s+/g, "_")}_CV.html`, buildPrintableResumeHtml(prof), "text/html");
  }

  function downloadInterviewIcs(interview) {
    const dt = (interview.date || "2026-12-20").replace(/-/g, "");
    const tm = (interview.time || "15:00").replace(":", "") + "00";
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//SkillMatch AI//Interview Scheduler//EN",
      "BEGIN:VEVENT",
      `UID:${interview.id}@skillmatch.ai`,
      `DTSTART:${dt}T${tm}`,
      `SUMMARY:Interview: ${interview.jobTitle} at ${interview.company}`,
      `DESCRIPTION:${interview.type} (${interview.mode}) - ${interview.notes || ""}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");
    downloadBlob(`${interview.id}_Interview.ics`, ics, "text/calendar");
  }

  return {
    parseUploadedFile,
    downloadBlob,
    buildPrintableResumeHtml,
    openPrintResume,
    downloadCandidateResume,
    downloadInterviewIcs
  };
})();
