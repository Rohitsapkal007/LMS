namespace LMS.Backend.DTOs.Domain.Course
{
    public class UploadUrlResponseDto
    {
        public string SasUrl { get; set; } = string.Empty;
        public string BlobUrl { get; set; } = string.Empty;
        public string BlobName { get; set; } = string.Empty;
    }
}
