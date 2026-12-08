import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { ThesisInfo, ThesisPrelims } from '~/types/thesis';
import {
  generateThesisInformationTex,
  generateProjectTex,
  generateBiographyTex,
  generateRunScript,
} from './latexGenerator';

export async function exportThesisZip(info: ThesisInfo, prelims: ThesisPrelims): Promise<void> {
  const zip = new JSZip();

  // 1. Generate primary tex files
  const thesisInfoTex = generateThesisInformationTex(info, prelims);
  const projectTex = generateProjectTex(info);
  const biographyTex = generateBiographyTex(info);
  const runSh = generateRunScript();

  zip.file('2_ThesisInformation.tex', thesisInfoTex);
  zip.file('project.tex', projectTex);
  zip.file('8_Biography.tex', biographyTex);
  zip.file('run.sh', runSh);

  // 2. Add preliminary section tex
  zip.file('3_PreliminarySection.tex', `% 3_PreliminarySection.tex
\\makecover
\\makeapproval
\\makeabstract
\\makeacknowledgements
`);

  // 3. Add sample chapters
  const chapters = zip.folder('Chapters');
  if (chapters) {
    chapters.file('4_1Introduction.tex', `\\chapter{บทนำ}
\\label{ch:introduction}

บทนี้จะนำเสนอภาพรวมของโครงงาน ${info.titleThai}

\\section{ความสำคัญและที่มาของปัญหา}
\\label{sec:background}
การจัดทำโครงงานสาขาวิชา ${info.majorThai} จำเป็นต้องมีรูปแบบเอกสารที่ได้มาตรฐานและถูกต้อง...

\\section{วัตถุประสงค์}
\\label{sec:objectives}
1. เพื่อศึกษาและพัฒนา...
2. เพื่อทดสอบประสิทธิภาพ...
`);

    chapters.file('4_2Methodology.tex', `\\chapter{ทฤษฎีและวิธีดำเนินการวิจัย}
\\label{ch:methodology}

บทนี้นำเสนอระเบียบวิธีการดำเนินงานและอัลกอริทึมที่เกี่ยวข้อง...
`);

    chapters.file('4_3Results.tex', `\\chapter{ผลการทดลองและการอภิปรายผล}
\\label{ch:results}

บทนี้แสดงผลการทดลองและการประเมินประสิทธิภาพ...
`);

    chapters.file('4_4Conclusion.tex', `\\chapter{สรุปผลและข้อเสนอแนะ}
\\label{ch:conclusion}

สรุปผลการดำเนินงานโครงงานและแนวทางการพัฒนาต่อยอดในอนาคต...
`);
  }

  // 4. Add Text section master
  zip.file('4_TextSection.tex', `\\include{Chapters/4_1Introduction}
\\include{Chapters/4_2Methodology}
\\include{Chapters/4_3Results}
\\include{Chapters/4_4Conclusion}
`);

  // 5. Add Reference section
  zip.file('5_ReferenceSection.tex', `\\cleardoublepage
\\phantomsection
\\addcontentsline{toc}{chapter}{\\bibname}
\\bibliographystyle{Rmutp${info.citationStyle.toLowerCase()}}
\\bibliography{6_References}
`);

  // 6. Add BibTeX file
  zip.file('6_References.bib', `@article{knuth1984texbook,
  author = {Knuth, Donald E.},
  title = {The TeXbook},
  year = {1984},
  publisher = {Addison-Wesley}
}

@book{lamport1994latex,
  author = {Lamport, Leslie},
  title = {LaTeX: A Document Preparation System},
  year = {1994},
  publisher = {Addison-Wesley}
}
`);

  // 7. Add Appendices
  zip.file('7_Appendices.tex', `\\appendix
\\chapter{คู่มือการใช้งานระบบ}
เนื้อหาคู่มือภาคผนวก...
`);

  // 8. Bundle RMUTP LaTeX class, bibliography style, and official logo
  const staticAssets: { url: string; zipPath: string; binary?: boolean }[] = [
    { url: '/latex-template/RmutpThesis.cls', zipPath: 'RmutpThesis.cls' },
    { url: '/latex-template/Rmutpbibsetting.sty', zipPath: 'Rmutpbibsetting.sty' },
    { url: '/latex-template/Figure/logo_rmutp.png', zipPath: 'Figure/logo_rmutp.png', binary: true },
  ];

  await Promise.all(
    staticAssets.map(async (asset) => {
      try {
        const res = await fetch(asset.url);
        if (!res.ok) return;
        if (asset.binary) {
          const buf = await res.arrayBuffer();
          zip.file(asset.zipPath, buf);
        } else {
          const text = await res.text();
          zip.file(asset.zipPath, text);
        }
      } catch {
        // Ignore optional asset fetch failures
      }
    })
  );

  // 9. Add README
  zip.file('README.md', `# ${info.titleThai}
## ${info.titleEnglish}

เล่มโครงงานจัดทำด้วย RMUTP LaTeX Thesis Template (${info.facultyThai} ${info.universityThai})

### 🚀 วิธีรัน (Compilation)
1. ติดตั้ง XeLaTeX (MacTeX, TeX Live หรือ MikTeX)
2. ติดตั้งฟอนต์ TH Sarabun New
3. รันคำสั่งใน Terminal:
\`\`\`bash
chmod +x run.sh
./run.sh
\`\`\`
หรือ
\`\`\`bash
xelatex project.tex
xelatex project.tex
\`\`\`
`);

  // Generate zip file and trigger download
  const blob = await zip.generateAsync({ type: 'blob' });
  const filename = `RMUTP_Thesis_${info.majorEnglish.replace(/\s+/g, '_')}_${info.academicYear}.zip`;
  saveAs(blob, filename);
}
