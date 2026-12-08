import type { ThesisInfo, ThesisPrelims } from '~/types/thesis';

export function generateThesisInformationTex(info: ThesisInfo, prelims: ThesisPrelims): string {
  const authorNamesThai = info.authors.map(a => a.nameThai).join('\\\\\n');
  const authorNamesThaiAbstract = info.authors.map(a => `: ${a.nameThai}`).join('\\\\\n');
  const authorNamesEnglish = info.authors.map(a => `: ${a.nameEnglish}`).join('\\\\\n');

  return `% =========================================================================
% 2_ThesisInformation.tex
% ไฟล์กำหนดข้อมูลโครงงาน มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร
% สร้างโดย RMUTP LaTeX Thesis Studio
% =========================================================================

\\pagestyle{topright}

% PART 1: ข้อมูลโครงงานและผู้จัดทำ
% =========================================================================
\\thesistitleThai{${info.titleThai}}
\\thesistitle{${info.titleEnglish}}

\\thesistitleforabstractThai{${info.titleThai}}
\\thesistitleforabstract{${info.titleEnglish}}

% รายชื่อผู้จัดทำโครงงาน
\\authorThai{${authorNamesThai}}
\\authorThaiForAbstract{${authorNamesThaiAbstract}}
\\author{${authorNamesEnglish}}

\\nametitle{}
\\dateofbirth{}
\\workposition{}

\\degreeThai{${info.degreeThai}}
\\degree{${info.degreeEnglish}}

\\majorThai{${info.majorThai}}
\\major{${info.majorEnglish}}

\\departmentThai{${info.departmentThai}}
\\department{${info.departmentEnglish}}

\\facultyThai{${info.facultyThai}}
\\faculty{${info.facultyEnglish}}

\\universityThai{${info.universityThai}}
\\university{${info.universityEnglish}}

\\academicyear{${info.academicYear}}
\\typeofwritingThai{${info.typeOfWritingThai}}
\\typeofwriting{${info.typeOfWritingEnglish}}
\\approvaldate{${info.approvalDate}}

% PART 2: คณะกรรมการสอบและอาจารย์ที่ปรึกษา
% =========================================================================
\\chairman{${info.committee.chairman}}
\\chairmandegree{${info.committee.chairmandegree}}

\\advisorThai{${info.committee.advisorThai}}
\\advisor{${info.committee.advisorEnglish}}

${info.committee.coadvisorThai ? `\\coadvisorThai{${info.committee.coadvisorThai}}
\\coadvisor{${info.committee.coadvisorEnglish || ''}}` : '% \\coadvisorThai{}'}

\\memberone{${info.committee.memberOne}}
\\memberonedegree{${info.committee.memberOneDegree}}

${info.committee.memberTwo ? `\\membertwo{${info.committee.memberTwo}}
\\membertwodegree{${info.committee.memberTwoDegree || ''}}` : '% \\membertwo{}'}

\\dean{${info.committee.dean}}

% PART 3: บทคัดย่อภาษาไทยและภาษาอังกฤษ
% =========================================================================
\\begin{abstractThai}
${prelims.abstractThai}
\\end{abstractThai}

\\keywordsThai{${prelims.keywordsThai.join(', ')}}

\\begin{abstract}
${prelims.abstractEnglish}
\\end{abstract}

\\keywords{${prelims.keywordsEnglish.join(', ')}}

% PART 4: กิตติกรรมประกาศ (Acknowledgements)
% =========================================================================
\\begin{acknowledgements}
${prelims.acknowledgements}
\\end{acknowledgements}

% PART 5: ผลงานตีพิมพ์ (Publications)
% =========================================================================
\\begin{publications}
${prelims.publications}
\\end{publications}
`;
}

export function generateBiographyTex(info: ThesisInfo): string {
  const bioEntries = info.authors.map((author, index) => {
    return `% --- ผู้จัดทำคนที่ ${index + 1}: ${author.nameThai} ---
\\oldchapter*{ประวัติผู้จัดทำโครงงาน}
\\addcontentsline{toc}{chapter}{ประวัติผู้จัดทำโครงงาน}

\\begin{flushright}
    % \\includegraphics[width=3.5cm]{Figure/photo${index + 1}.jpg} 
\\end{flushright}

\\vspace{1em}
\\renewcommand{\\arraystretch}{1.6}
\\begin{longtable}{@{}p{0.3\\linewidth} c p{0.65\\linewidth}@{}}
    \\textbf{ชื่อโครงงาน} & : & \\parbox[t]{\\linewidth}{${info.titleThai} \\\\ \\textit{${info.titleEnglish}}} \\\\
    \\textbf{สาขาวิชา} & : & ${info.majorThai} \\\\
    \\textbf{ชื่อ-นามสกุล} & : & ${author.nameThai} \\\\ 
    \\textbf{รหัสประจำตัวนักศึกษา} & : & ${author.studentId} \\\\
    \\textbf{วันเดือนปีเกิด} & : & ${author.birthDate} \\\\
    \\textbf{ประวัติการศึกษา} & : & \\parbox[t]{\\linewidth}{${author.education}} \\\\[2ex] 
    \\textbf{ที่อยู่ที่สามารถติดต่อได้} & : & ${author.address} \\\\
    \\textbf{เบอร์โทรศัพท์มือถือ} & : & ${author.phone} \\\\
    \\textbf{ที่อยู่อิเล็กทรอนิกส์} & : & ${author.email} \\\\
\\end{longtable}

${index < info.authors.length - 1 ? '\\newpage\n' : ''}`;
  }).join('\n\n');

  return `\\makeatletter\n\n${bioEntries}\n\n\\makeatother\n`;
}

export function generateProjectTex(info: ThesisInfo): string {
  return `\\documentclass[${info.fontSize},${info.paperOption},a4paper]{RmutpThesis}

% กำหนดรูปแบบการอ้างอิงบรรณานุกรม (APA หรือ vancouver)
\\bibmanual{${info.citationStyle}}

\\usepackage{Rmutpbibsetting}
\\usepackage{array}
\\usepackage{rotating}
\\usepackage{hyperref}
\\usepackage{pdfpages}
\\hypersetup{colorlinks,
	citecolor=blue,
	filecolor=black,
	linkcolor=blue,
	urlcolor=blue,
	pdftex}
\\usepackage{tcolorbox}
\\usepackage{wasysym}
\\usepackage{tikz}
\\usetikzlibrary{shapes.geometric, arrows, arrows.meta, positioning, quotes, shapes, angles, calc}
\\usepackage{pgfplots}
\\pgfplotsset{compat=1.15}
\\usepackage{caption}
\\usepackage{subcaption}
\\usepackage{multirow}
\\tcbuselibrary{skins, breakable, listingsutf8}
\\usepackage{fontspec} 
\\usepackage{csvsimple}
\\usepackage{listings}
\\usepackage{morewrites}
\\usepackage{multicol}
\\usepackage{lastpage}
\\usepackage{enumitem}

% การตั้งค่าสารบัญโปรแกรม (List of Listings)
\\renewcommand{\\lstlistlistingname}{สารบัญโปรแกรม}
\\renewcommand{\\lstlistingname}{โปรแกรม}
\\makeatletter
\\let\\oldlstlistoflistings\\lstlistoflistings
\\renewcommand{\\lstlistoflistings}{%
	\\cleardoublepage\\newpage\\phantomsection
	\\addcontentsline{toc}{chapter}{\\lstlistlistingname}%
	\\oldlstlistoflistings}
\\makeatother

% กล่องทฤษฎีบท (Theorem Box)
\\newtcolorbox[auto counter, number within=section]{thmbox}[1][]{%
	title={#1}, 
	colframe=blue!97!black, colback=blue!10, coltitle=white, 
	fonttitle=\\bfseries, breakable
}

% กล่องโค้ดภาษา C (ccode)
\\newtcolorbox{ccode}[1][]{%
	title={ภาษา C},
	colframe=gray!70!black, colback=black!85,
	coltitle=white, fonttitle=\\bfseries,
	listing only, listing options={language=C}, breakable, #1
}

% กล่องโค้ดภาษา MATLAB (matlabcode)
\\newtcolorbox{matlabcode}[1][]{%
	title={MATLAB},
	colframe=gray!70!black, colback=gray!10,
	coltitle=black, fonttitle=\\bfseries,
	listing only, listing options={language=Matlab, basicstyle=\\ttfamily\\small},
	breakable, #1
}

\\begin{document}
	% ส่วนข้อมูลโครงงาน
	\\include{2_ThesisInformation}
	\\pagenumbering{roman}
	\\include{3_PreliminarySection}
	\\tableofcontents
	\\listoftables
	\\listoffigures
	\\cleardoublepage
	\\phantomsection
	\\addcontentsline{toc}{chapter}{\\lstlistlistingname}
	\\lstlistoflistings

	\\cleardoublepage
	\\pagenumbering{arabic}
	% เนื้อหาโครงงาน บทที่ 1 - 5
	\\include{4_TextSection}
	\\include{5_ReferenceSection}
	\\include{7_Appendices}
	\\include{8_Biography}
	\\label{LastPage}
\\end{document}
`;
}

export function generateRunScript(): string {
  return `#!/bin/bash
set -e

# =========================================================================
# Script สำหรับคอมไพล์เล่มโครงงาน RMUTP ด้วย XeLaTeX
# =========================================================================

echo "📘 กำลังเริ่มคอมไพล์ project.tex ด้วย XeLaTeX..."
cd "$(dirname "$0")"

# ล้างไฟล์ชั่วคราว
rm -f project.{aux,log,out,toc,lof,lot,lol,fls,fdb_latexmk,synctex.gz,xdv,mw,nlo}

# รันรอบที่ 1 เพื่อสร้าง aux และ cross-references
echo "🔄 Compilation Pass 1/2..."
xelatex -interaction=nonstopmode -halt-on-error project.tex

# รันรอบที่ 2 เพื่อจัดระเบียบเลขหน้าและสารบัญ
echo "🔄 Compilation Pass 2/2..."
xelatex -interaction=nonstopmode -halt-on-error project.tex

echo "✅ คอมไพล์สำเร็จเรียบร้อย! ได้ไฟล์: project.pdf"
`;
}
