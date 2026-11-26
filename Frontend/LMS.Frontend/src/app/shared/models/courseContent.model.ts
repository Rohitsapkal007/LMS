export interface courseContentModel{
    id : number,
    courseId : number,
    title? : string,
    fileName? : string,
    fileUrl? : string,
    contentType? : string,
}

export interface LearningContentModel{
    contentId : number,
    title : string,
    fileUrl : string,
    contentType : string,
    isCompleted : boolean,
    watchedSeconds : number,
    temporaryVideoUrl : string,
    LastViewedOn : Date
}

export interface CourseContentLearningModel {
    currentContentId: number;
    contents: LearningContentModel[];
}