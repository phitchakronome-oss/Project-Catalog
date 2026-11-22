export interface Major {
  idmajor: number | string;
  major_name: string;
}

export interface Year {
  idyear: number | string;
  year: number | string;
}

export interface Subject {
  idsubject: number | string;
  subject_name: string;
  idyear?: number | string;
}

export interface Professor {
  idprofessor: number | string;
  name: string;
  surname: string;
  Eng_name?: string;
  professor_email?: string;
  img_professor?: string | null;
  idmajor?: number | string | null;
  Major?: Major | null;
  subjectsList?: Subject[];
  projectCount?: number;
}

export interface ProfessorSubject {
  idprofessor?: number | string;
  idsubject?: number | string;
  Subject?: Subject;
  Professor?: Professor;
}

export interface Account {
  idacc: string;
  name: string;
  surname: string;
  email?: string | null;
  email_verified_at?: string | null;
  emailVerified?: boolean;
  profile_img?: string | null;
  role: 'admin' | 'Admin' | 'user' | 'User'| string;
  student_id?: string | null;
  idmajor?: number | string | null;
  idyear?: number | string | null;
  Major?: Major | null;
  Year?: Year | null;
  Sheet?: Array<{ count?: number }>;
}

export interface Sheet {
  idsheet?: number | string;
  sheet_name?: string;
  description?: string | null;
  file_path?: string;
  file_url: string;
  sheet_cover?: string | null;
  created_at?: string;
  idsubject?: number | string;
  idprofessor?: number | string | null;
  idmajor?: number | string;
  idacc?: string;
  Account?: {
    name: string;
    surname: string;
    idyear?: number | string;
  } | null;
  Subject?: {
    subject_name: string;
    idyear?: number | string;
  } | null;
  Professor?: {
    idprofessor?: number | string;
    name: string;
    surname: string;
  } | null;
  Major?: {
    idmajor?: number | string;
    major_name: string;
  } | null;
  favCount?: number;
  ratingScore?: string;
}

export interface FavSheet {
  idfav?: number | string;
  idacc?: string;
  idsheet?: number | string;
  Sheet?: Sheet;
}

export interface RegisterPayload {
  studentId: string;
  password: string;
  fname: string;
  lname: string;
  idmajor: string | number;
  idyear: string | number;
}

export interface UploadSheetPayload {
  sheet_name: string;
  description?: string;
  idsubject?: string | number | null;
  idprofessor?: string | number | null;
  idmajor?: string | number;
  idacc: string;
  file: File;
  bannerFile?: File | null;
  sheet_cover?: string | null;
}
