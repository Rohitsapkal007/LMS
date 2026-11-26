import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CourseServices } from '../../../../services/course.services';
import { CourseContentLearningModel, LearningContentModel } from '../../../../shared/models/courseContent.model';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';

@Component({
  imports: [CommonModule],
  standalone: true,
  selector: 'app-course-learning',
  styleUrl: './course-learning.scss',
  templateUrl: './course-learning.html',
})
export class CourseLearning implements OnInit {
  contents!: LearningContentModel[];
  courseId!: number
  selectedVideoUrl: string = 'https://lmsstorage123.blob.core.windows.net/videos/150c7276-172a-4c8e-a8cf-e147b5562b96_intro.mp4'
  title: string = 'intro'
  currentContentId!: number


  constructor(private route: ActivatedRoute,
    private courseServices: CourseServices,
    private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.courseId = Number(this.route.snapshot.paramMap.get('courseId'));
    this.loadCoursLearningContent();
  }

  loadCoursLearningContent() {
    this.courseServices.getStudentCourseLearning(this.courseId).subscribe({
      next: (data: CourseContentLearningModel) => {
        this.currentContentId = data.currentContentId
        this.contents = data.contents;
        this.cdr.detectChanges();

        var currentVideo = data.contents.find(x => x.contentId === data.currentContentId);

        if (currentVideo == null || currentVideo == undefined) {
          var currentVideoTemp = data.contents
                                .filter(x =>(x.contentType.toLowerCase().includes('video') && !x.isCompleted))
                                .sort((a, b) => a.contentId - b.contentId)[0];
          
          this.selectedVideoUrl = currentVideoTemp.temporaryVideoUrl;
          this.title = currentVideoTemp.title;
        }
        else {
          this.selectedVideoUrl = currentVideo.temporaryVideoUrl;
          this.title = currentVideo.title;
        }
      },
      error: (err) => {
        Swal.fire('Error', 'Something went wrong while fetching data', 'error');
      }
    })


  }

  loadCurrentContent( contentId: number, fileUrl: string) {
    const formData = new FormData();
    formData.append('courseId', this.courseId.toString());
    formData.append('contentId', contentId.toString());

    this.courseServices.insertStudentCourseLearning(formData).subscribe({
      next: () => {
        var content = this.contents.find(x => x.contentId == contentId);
        if(content != null && content != undefined)
        {
          this.selectedVideoUrl = content.temporaryVideoUrl;
          this.title = content.title;
        }
      },
      error: (err) => {
        console.log(err);
        Swal.fire('Error!', 'Something went wrong : ' + err.error, 'error'); }
    })

  }
}
