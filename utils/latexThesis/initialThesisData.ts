import type { ThesisInfo, ThesisPrelims, CodeSnippet } from '~/types/thesis';

export const initialThesisInfo: ThesisInfo = {
  titleThai: 'การพัฒนาเทมเพลต LaTeX สำหรับการจัดทำเล่มโครงงานสาขาวิทยาการคอมพิวเตอร์',
  titleEnglish: 'LaTeX Template Development for Computer Science Project Reports',
  degreeThai: 'วิทยาศาสตรบัณฑิต (วิทยาการคอมพิวเตอร์)',
  degreeEnglish: 'Bachelor of Science (Computer Science)',
  majorThai: 'วิทยาการคอมพิวเตอร์',
  majorEnglish: 'Computer Science',
  departmentThai: 'ภาควิชาวิทยาการคอมพิวเตอร์',
  departmentEnglish: 'Department of Computer Science',
  facultyThai: 'คณะวิทยาศาสตร์และเทคโนโลยี',
  facultyEnglish: 'Faculty of Science and Technology',
  universityThai: 'มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร',
  universityEnglish: 'Rajamangala University of Technology Phra Nakhon',
  academicYear: '2568',
  typeOfWritingThai: 'โครงงานวิจัย',
  typeOfWritingEnglish: 'Project Report',
  approvalDate: '19 กุมภาพันธ์ 2568',
  citationStyle: 'APA',
  paperOption: 'oneside',
  fontSize: '16pt',
  authors: [
    {
      id: '1',
      nameThai: 'นายรอซมี เรืองปราชญ์',
      nameEnglish: 'Rosmie Ruangprach',
      studentId: '056550201211-7',
      birthDate: 'วันที่ 12 เดือน กันยายน ปี พ.ศ. 2546',
      education: 'ศึกษาต่อระดับปริญญาตรี ในปี พ.ศ. 2565 สาขาวิชาวิทยาการคอมพิวเตอร์ มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร',
      address: '11 หมู่ 9 ต.สวนใหญ่ อ.เมือง จ.นนทบุรี 11100',
      phone: '092-751-3173',
      email: 'rosmie-r@rmutp.ac.th',
    },
    {
      id: '2',
      nameThai: 'นายเอกธนิก รุ่งสว่าง',
      nameEnglish: 'Akethanick Rungsawang',
      studentId: '056550201215-8',
      birthDate: 'วันที่ 16 เดือน สิงหาคม ปี พ.ศ. 2546',
      education: 'ศึกษาต่อระดับปริญญาตรี ในปี พ.ศ. 2565 สาขาวิชาวิทยาการคอมพิวเตอร์ มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร',
      address: '732/5 ถ.บางขุนเทียน-ชายทะเล แขวงท่าข้าม เขตบางขุนเทียน จ.กรุงเทพมหานคร 10150',
      phone: '093-607-7303',
      email: 'akethanick-r@rmutp.ac.th',
    },
    {
      id: '3',
      nameThai: 'นายอนุตร โสรัตยาทร',
      nameEnglish: 'Anut Soratayatorn',
      studentId: '056550201218-2',
      birthDate: 'วันที่ 24 เดือน พฤศจิกายน ปี พ.ศ. 2545',
      education: 'ศึกษาต่อระดับปริญญาตรี ในปี พ.ศ. 2565 สาขาวิชาวิทยาการคอมพิวเตอร์ มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร',
      address: 'กรุงเทพมหานคร',
      phone: '081-234-5678',
      email: 'anut-s@rmutp.ac.th',
    }
  ],
  committee: {
    chairman: 'ผู้ช่วยศาสตราจารย์ ดร.เมธิญาณินฆ์ คำขาว',
    chairmandegree: 'Asst.Prof.Dr.Maytiyanin Komkhao',
    advisorThai: 'อาจารย์ ดร.วรภัคย์ นิธิอารยภาคย์',
    advisorEnglish: 'Dr. Worapak Nithiarayapak',
    coadvisorThai: '',
    coadvisorEnglish: '',
    memberOne: 'ดร.ณัฐติญา ไข่ติยากุล',
    memberOneDegree: 'Dr. Nattiya Khaitiyakun',
    dean: 'อาจารย์ศิริชัย สาระมนัส'
  }
};

export const initialThesisPrelims: ThesisPrelims = {
  abstractThai: `โครงงานนี้มีวัตถุประสงค์เพื่อพัฒนาเทมเพลต LaTeX ที่ใช้งานง่ายและสะดวกสำหรับนักศึกษาระดับปริญญาตรีและบัณฑิตศึกษาในการจัดทำเล่มโครงงาน โดยเทมเพลตนี้ช่วยลดความซับซ้อนในการจัดรูปแบบเอกสารให้สอดคล้องกับข้อกำหนดของสาขาวิชาวิทยาการคอมพิวเตอร์ พร้อมทั้งเพิ่มประสิทธิภาพในการจัดทำเอกสาร ลดเวลาและข้อผิดพลาดที่อาจเกิดขึ้น โดยได้รับการออกแบบให้ผู้ที่ไม่มีพื้นฐาน LaTeX ก็สามารถใช้งานได้อย่างง่ายดาย โครงการนี้ครอบคลุมการพัฒนาโครงสร้างเทมเพลต การทดสอบใช้งานร่วมกับฟีเจอร์สำคัญ เช่น การอ้างอิง ตาราง รูปภาพ และกล่องแสดงโค้ดคำนวณ รวมถึงการจัดทำเอกสารคู่มือการใช้งานและการรวบรวมข้อเสนอแนะเพื่อปรับปรุงต่อไป`,
  keywordsThai: ['LaTeX', 'เทมเพลต', 'โครงงาน', 'วิทยาการคอมพิวเตอร์', 'การจัดเตรียมเอกสาร'],
  abstractEnglish: `This project aims to develop a user-friendly LaTeX template designed specifically for students in the Department of Computer Science to streamline the project documentation process. The template simplifies complex formatting tasks to ensure full compliance with departmental guidelines, thereby enhancing efficiency while reducing formatting errors. Designed for accessibility, the template allows students with no prior LaTeX experience to write with ease. The scope includes class definition files, bilingual support, XeLaTeX configuration, automated indexing, citation engines, and comprehensive documentation.`,
  keywordsEnglish: ['LaTeX', 'Template', 'Thesis', 'Computer Science', 'Document Preparation'],
  acknowledgements: `เอกสารและเทมเพลตชุดนี้จัดทำขึ้นสำหรับนักศึกษา สาขาวิชาวิทยาการคอมพิวเตอร์ คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร เพื่อเป็นเครื่องมือในการจัดทำเล่มรายงานโครงงานวิจัยให้ถูกต้องตามมาตรฐานบัณฑิตศึกษา

ขอขอบพระคุณ อาจารย์ ดร.วรภัคย์ นิธิอารยภาคย์ อาจารย์ที่ปรึกษาโครงงาน ที่ได้ให้คำแนะนำ แนวคิด คำปรึกษา ตลอดจนตรวจทานความถูกต้องอย่างดียิ่ง ขอขอบพระคุณคณะกรรมการสอบทุกท่านที่ได้สละเวลาอันมีค่าในการให้ข้อเสนอแนะเพื่อปรับปรุงเล่มรายงานนี้ให้มีความสมบูรณ์ยิ่งขึ้น`,
  publications: `1. การพัฒนาเทมเพลต LaTeX สำหรับเอกสารวิชาการ มหาวิทยาลัยเทคโนโลยีราชมงคลพระนคร, การประชุมวิชาการระดับชาติ, 2568.`
};

export const codeSnippetsList: CodeSnippet[] = [
  {
    id: 'c-code',
    title: 'กล่องซอร์สโค้ดภาษา C (ccode box)',
    category: 'code',
    description: 'กล่องไฮไลต์โค้ดภาษา C พร้อมแถบเลขบรรทัด และสไตล์โทนสีเข้มพรีเมียม',
    previewDescription: 'แสดงโค้ดภาษา C ไฮไลต์คีย์เวิร์ด, คอมเมนต์, สตริง และหมายเลขบรรทัด',
    latexCode: `\\begin{ccode}
#include <stdio.h>

int main() {
    // แสดงข้อความต้อนรับ
    printf("ยินดีต้อนรับสู่ RMUTP LaTeX Template!\\n");
    return 0;
}
\\end{ccode}`
  },
  {
    id: 'matlab-code',
    title: 'กล่องซอร์สโค้ด MATLAB (matlabcode box)',
    category: 'code',
    description: 'กล่องไฮไลต์โค้ดโปรแกรม MATLAB สำหรับงานคำนวณเชิงตัวเลข',
    previewDescription: 'แสดงการคำนวณเมทริกซ์และกราฟใน MATLAB',
    latexCode: `\\begin{matlabcode}
% คำนวณค่าอนุกรมเทย์เลอร์
x = linspace(-pi, pi, 100);
y = cos(x);
plot(x, y, 'r-', 'LineWidth', 2);
grid on;
title('Cosine Function Approximation');
\\end{matlabcode}`
  },
  {
    id: 'theorem-box',
    title: 'กล่องทฤษฎีบท / บทนิยาม (thmbox)',
    category: 'math',
    description: 'กล่องสีน้ำเงินสวยงามพร้อมตัวนับลำดับอัตโนมัติตามบท',
    previewDescription: 'กล่องทฤษฎีบทสีฟ้าคราม รองรับการตัดข้ามหน้า (breakable)',
    latexCode: `\\begin{thmbox}[ทฤษฎีบทของเทย์เลอร์ (Taylor's Theorem)]
ให้ $f: [a, b] \\to \\mathbb{R}$ เป็นฟังก์ชันที่หาอนุพันธ์ได้ $n+1$ ครั้ง บนช่วงเปิด $(a, b)$ จะได้ว่า:
\\[ f(x) = \\sum_{k=0}^n \\frac{f^{(k)}(x_0)}{k!} (x - x_0)^k + R_n(x) \\]
\\end{thmbox}`
  },
  {
    id: 'tikz-flowchart',
    title: 'แผนภาพ Flowchart ด้วย TikZ',
    category: 'diagram',
    description: 'ไดอะแกรมโฟลว์ชาร์ตแบบเวกเตอร์ คมชัด 100% ไม่แตกเมื่อซูม',
    previewDescription: 'บล็อกสี่เหลี่ยม มน Diamond และลูกศรเชื่อมโยงตามมาตรฐาน',
    latexCode: `\\begin{figure}[htbp]
\\centering
\\begin{tikzpicture}[node distance=1.5cm]
\\node (start) [startstop] {เริ่มต้น};
\\node (in1) [io, below of=start] {รับค่า $N$};
\\node (pro1) [process, below of=in1] {ประมวลผลอัลกอริทึม};
\\node (dec1) [decision, below of=pro1, yshift=-0.5cm] {เสร็จสิ้น?};
\\node (stop) [startstop, below of=dec1, yshift=-0.5cm] {จบการทำงาน};

\\draw [arrow] (start) -- (in1);
\\draw [arrow] (in1) -- (pro1);
\\draw [arrow] (pro1) -- (dec1);
\\draw [arrow] (dec1) -- node[anchor=east] {ใช่} (stop);
\\draw [arrow] (dec1.east) -- ++(1,0) |- node[anchor=south] {ไม่ใช่} (pro1.east);
\\end{tikzpicture}
\\caption{แผนผังขั้นตอนการทำงานของระบบ}
\\label{fig:system_flowchart}
\\end{figure}`
  },
  {
    id: 'csv-table',
    title: 'การนำเข้าตารางข้อมูลจากไฟล์ CSV',
    category: 'table',
    description: 'ดึงข้อมูลจากตาราง CSV มาเรนเดอร์เป็นตาราง LaTeX อัตโนมัติด้วย csvsimple',
    previewDescription: 'ดึงคอลัมน์จาก csv/grade.csv หรือ csv/SolutionOfmyFunc.csv อัตโนมัติ',
    latexCode: `\\begin{table}[htbp]
\\centering
\\caption{ตารางแสดงผลลัพธ์การคำนวณจากไฟล์ข้อมูล}
\\label{tab:csv_data}
\\csvautobooktabular{csv/SolutionOfmyFunc.csv}
\\end{table}`
  },
  {
    id: 'bib-citation',
    title: 'การอ้างอิงบรรณานุกรม (Citation)',
    category: 'citation',
    description: 'อ้างอิงเอกสารในเนื้อหาโดยใช้คีย์จากไฟล์ 6_References.bib',
    previewDescription: 'อ้างอิงแบบ APA หรือตัวเลข Vancouver อัตโนมัติ',
    latexCode: `จากการศึกษาของ Knuth \\cite{knuth1984texbook} และ Lamport \\cite{lamport1994latex}
ได้เสนอแนวคิดเรื่องการแยกเนื้อหาออกจากรูปแบบการแสดงผล (Separation of Content and Style)`
  }
];
