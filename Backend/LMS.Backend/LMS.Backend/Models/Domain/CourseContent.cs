namespace LMS.Backend.Models.Domain
{
    public class CourseContent
    {
        public int Id { get; set; }
        public int CourseId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string FileUrl { get; set; } = string.Empty;
        public string FileName { get; set; } = string.Empty;
        public string ContentType { get; set; } = string.Empty; // Video, Resource
        public DateTime CreatedAt { get; set; }
        public ICollection<StudentCourseLearning> studentCourseLearnings { get; set; }
    }
}
