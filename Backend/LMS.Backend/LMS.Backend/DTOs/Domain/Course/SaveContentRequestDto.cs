namespace LMS.Backend.DTOs.Domain.Course
{
    public class SaveContentRequestDto
    {
        public int courseId { get; set; }
        public string title { get; set; } = "";
        public string fileUrl { get; set; } = "";
        public string fileName { get; set; } = "";
        public string contentType { get; set; } = "";
    }
}
