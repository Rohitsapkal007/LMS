export interface Enrollment{
    courseId : number,
    title : string,
    totalEnrollment : number
}

export interface EnrolledStudent{
    enrollmentId : number,
    userName: string,
    email: string,
    purchaseDate : Date,
    title : string,
    progress : number,
    status : string
}

export interface EnrolledCourses{
    courseId : number,
    thumbnailUrl : string,
    title : string,
    description : string,
    syllabus : string,
    duration : number,
    status : string,
    purchaseDate : Date,
    progress : number
}