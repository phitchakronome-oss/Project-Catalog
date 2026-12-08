export interface Author {
  id: string;
  nameThai: string;
  nameEnglish: string;
  studentId: string;
  birthDate: string;
  education: string;
  address: string;
  phone: string;
  email: string;
  photoUrl?: string;
}

export interface Committee {
  chairman: string;
  chairmandegree: string;
  advisorThai: string;
  advisorEnglish: string;
  coadvisorThai?: string;
  coadvisorEnglish?: string;
  memberOne: string;
  memberOneDegree: string;
  memberTwo?: string;
  memberTwoDegree?: string;
  dean: string;
}

export interface ThesisInfo {
  titleThai: string;
  titleEnglish: string;
  degreeThai: string;
  degreeEnglish: string;
  majorThai: string;
  majorEnglish: string;
  departmentThai: string;
  departmentEnglish: string;
  facultyThai: string;
  facultyEnglish: string;
  universityThai: string;
  universityEnglish: string;
  academicYear: string;
  typeOfWritingThai: string;
  typeOfWritingEnglish: string;
  approvalDate: string;
  citationStyle: 'APA' | 'vancouver';
  paperOption: 'oneside' | 'twoside';
  fontSize: '16pt' | '14pt' | '12pt';
  authors: Author[];
  committee: Committee;
}

export interface ThesisPrelims {
  abstractThai: string;
  keywordsThai: string[];
  abstractEnglish: string;
  keywordsEnglish: string[];
  acknowledgements: string;
  publications: string;
}

export interface CodeSnippet {
  id: string;
  title: string;
  category: 'code' | 'math' | 'diagram' | 'table' | 'citation';
  description: string;
  latexCode: string;
  previewDescription: string;
}
