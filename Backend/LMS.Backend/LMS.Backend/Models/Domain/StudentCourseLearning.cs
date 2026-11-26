using System.ComponentModel.DataAnnotations.Schema;

namespace LMS.Backend.Models.Domain
{
    public class StudentCourseLearning
    {
        public int Id { get; set; }
        [ForeignKey("User")]
        public int StudentId { get; set; }
        [ForeignKey("Course")]
        public int CourseId { get; set; }
        [ForeignKey("CourseContent")]
        public int ContentId { get; set; }
        public bool IsCompleted { get; set; }
        public DateTime LastViewedOn { get; set; }
        public int WatchedSeconds { get; set; }
    }
}
