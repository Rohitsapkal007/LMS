using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LMS.Backend.Migrations
{
    /// <inheritdoc />
    public partial class addedStudentCourseLearningTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "studentCourseLearnings",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    StudentId = table.Column<int>(type: "int", nullable: false),
                    CourseId = table.Column<int>(type: "int", nullable: false),
                    ContentId = table.Column<int>(type: "int", nullable: false),
                    IsCompleted = table.Column<bool>(type: "bit", nullable: false),
                    LastViewedOn = table.Column<DateTime>(type: "datetime2", nullable: false),
                    WatchedSeconds = table.Column<int>(type: "int", nullable: false),
                    CourseContentId = table.Column<int>(type: "int", nullable: true),
                    EnrollmentId = table.Column<int>(type: "int", nullable: true),
                    UserId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_studentCourseLearnings", x => x.Id);
                    table.ForeignKey(
                        name: "FK_studentCourseLearnings_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_studentCourseLearnings_courseContent_CourseContentId",
                        column: x => x.CourseContentId,
                        principalTable: "courseContent",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_studentCourseLearnings_courses_CourseId",
                        column: x => x.CourseId,
                        principalTable: "courses",
                        principalColumn: "CourseId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_studentCourseLearnings_enrollments_EnrollmentId",
                        column: x => x.EnrollmentId,
                        principalTable: "enrollments",
                        principalColumn: "EnrollmentId");
                });

            migrationBuilder.CreateIndex(
                name: "IX_studentCourseLearnings_CourseContentId",
                table: "studentCourseLearnings",
                column: "CourseContentId");

            migrationBuilder.CreateIndex(
                name: "IX_studentCourseLearnings_CourseId",
                table: "studentCourseLearnings",
                column: "CourseId");

            migrationBuilder.CreateIndex(
                name: "IX_studentCourseLearnings_EnrollmentId",
                table: "studentCourseLearnings",
                column: "EnrollmentId");

            migrationBuilder.CreateIndex(
                name: "IX_studentCourseLearnings_UserId",
                table: "studentCourseLearnings",
                column: "UserId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "studentCourseLearnings");
        }
    }
}
