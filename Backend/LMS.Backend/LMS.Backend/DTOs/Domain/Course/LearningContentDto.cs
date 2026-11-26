namespace LMS.Backend.DTOs.Domain.Course
{
    public class LearningContentDto
    {
        public int ContentId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string FileUrl { get; set; } = string.Empty;
        public string ContentType { get; set; } = string.Empty;
        public bool IsCompleted { get; set; }
        public int WatchedSeconds { get; set; }
        public string TemporaryVideoUrl { get; set; }
        public DateTime LastViewedOn { get; set; }
    }

    public class LearningContentResponseDto
    {
        public int CurrentContentId { get; set; }
        public List<LearningContentDto> Contents { get; set; }
    }
}
