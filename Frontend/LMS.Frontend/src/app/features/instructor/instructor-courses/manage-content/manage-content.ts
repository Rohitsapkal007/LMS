import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { ViewChild, ElementRef } from '@angular/core';
import { CourseServices } from '../../../../services/course.services';
import { HttpEventType } from '@angular/common/http';
import { catchError, of } from 'rxjs';
import { courseContentModel } from '../../../../shared/models/courseContent.model';
import { CommonService } from '../../../../services/common.services';

@Component({
  imports: [CommonModule, FormsModule],
  standalone: true,
  selector: 'app-manage-content',
  styleUrl: './manage-content.scss',
  templateUrl: './manage-content.html',
})

export class ManageContent implements OnInit {
  private resourceFileInput?: HTMLInputElement;
  private videoFileInput?: HTMLInputElement;
  courseid!: number;
  activeTab = 'videos';
  videoTitle: string = '';
  selectedVideo: File | null = null;
  selectedResource: File | null = null;
  videos: courseContentModel[] = [];
  resources: courseContentModel[] = [];
  uploadProgress = 0;
  isUploading = false;

  constructor(private activatedRoute: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private courseServices: CourseServices,
    private router: Router,
    private commonService: CommonService) { }

  ngOnInit(): void {
    this.courseid = Number(this.activatedRoute.snapshot.paramMap.get('courseId'));
    this.loadCourseContents();
  }

  loadCourseContents(): void {

    this.courseServices.loadCourseContents(this.courseid).subscribe({
      next: (data: any[]) => {
        if (!data) {
          this.videos = [];
          this.resources = [];
          return;
        }

        this.videos = data.filter(x => x.contentType.includes('video'));
        this.resources = data.filter(x => !x.contentType.includes('video'));
        this.cdr.markForCheck();

      },
      error: (err) => {
        Swal.fire('Error!', 'Failed to load course content data' + err.error, 'error');
      }
    })
  }

  get canSubmit(): boolean {
    return this.videos.length > 0 &&
      this.resources.length > 0;
  }

  onVideoSelected(event: any): void {
    const input = event.target as HTMLInputElement;

    if (input.files?.length) {
      this.selectedVideo = input.files[0];
    }
    this.videoFileInput = input;
  }

  addVideo(): void {
    var videoLength = this.videos.length;
    const formData = new FormData();
    const metaFormData = new FormData();
    if (videoLength >= 1) {
      var video = this.videos.find(v => (v.title!.toLowerCase() == this.videoTitle.toLowerCase() || v.fileName!.toLowerCase() == this.selectedVideo?.name.toLowerCase()));
      if (video) {
        Swal.fire('validation', 'Duplicate title or fileName is not allowed', 'warning');
        return;
      }
    }
    if (!this.videoTitle.trim()) {
      Swal.fire('validation', 'Lecture title is required', 'warning');
      return;
    }

    if (!this.selectedVideo) {
      Swal.fire('validation', 'Please select a video', 'warning');
      return;
    }

    formData.append('fileName', this.selectedVideo!.name);
    formData.append('containerName', "videos");

    this.isUploading = true;
    this.uploadProgress = 0;

    this.commonService.generateUploadUrl(formData)
      .subscribe({
        next: generateUploadUrl => {

          this.commonService.uploadBlockBlob(generateUploadUrl.sasUrl, this.selectedVideo!)
            .subscribe({
              next: event => {
                if (event.type === HttpEventType.UploadProgress) {
                  this.uploadProgress = Math.round(100 * event.loaded / (event.total || 1));
                  this.cdr.detectChanges();
                }

                if (event.type === HttpEventType.Response) {
                  this.isUploading = false;

                  metaFormData.append('courseId', this.courseid.toString());
                  metaFormData.append('title', this.videoTitle);
                  metaFormData.append('fileUrl', generateUploadUrl.blobUrl);
                  metaFormData.append('fileName', this.selectedVideo!.name);
                  metaFormData.append('contentType', this.selectedVideo!.type);

                  this.commonService.saveMetadata(metaFormData)
                    .subscribe({
                      next: () => {
                        Swal.fire('Success', 'Video uploaded', 'success');
                        if (this.videoFileInput)
                          this.videoFileInput.value = '';
                        this.selectedVideo = null;
                        this.videoTitle = '';
                        this.loadCourseContents();
                      },
                      error: err => {
                        Swal.fire('Failed', `Something went wrong : ${err} `, 'error');
                      }
                    });

                }
              },
              error: err => {
                Swal.fire('Failed', `Something went wrong : ${err.error} `, 'error');
              }
            });
        },
        error: err => {
          Swal.fire('Failed', `Something went wrong : ${err.error} `, 'error');
        }
      });
  }

  deleteVideo(videoId: number): void {
    if (this.videos.find(v => v.id == videoId)) {
      if (this.videos.length == 1) {
        Swal.fire('validation', 'Atleast one lecture is mandatory', 'warning');
      }
      else {
        Swal.fire({
          title: "Are you sure?",
          text: 'this video will be removed',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'yes',
          cancelButtonText: 'no',
          confirmButtonColor: '#d33',
          cancelButtonColor: '#3085d6'
        }).then((result) => {
          if (result.isConfirmed) {
            this.courseServices.deleteCourseContents(videoId).subscribe({
              next: () => {
                Swal.fire('Success', 'Video deleted successfully', 'success');
                this.videos = this.videos.filter(v => v.id != videoId);
                this.cdr.markForCheck();
              },
              error: (err) => {
                Swal.fire('Failed!', 'Failed to delete the video', 'error');
              }
            })
          }
        })
      }
    }
    else {
      Swal.fire('Invalid', 'Delete action is not present for this lecture', 'warning');
    }
  }

  onResourceSelected(event: any): void {
    const input = event.target as HTMLInputElement;

    if (input.files?.length) {
      this.selectedResource = input.files[0];
    }

    this.resourceFileInput = input;
  }

  addResource(): any {
    const formData = new FormData();
    var length = this.resources.length;
    if (length >= 1) {
      var video = this.resources.find(v => v.fileName!.toLowerCase() == this.selectedResource?.name.toLowerCase());
      if (video) {
        Swal.fire('Validation', 'Duplicate fileName is not allowed', 'warning');
        return;
      }
    }

    if (!this.selectedResource) {
      Swal.fire('Validation', 'Please select the file before upload', 'warning');
      return;
    }

    formData.append('fileName', "");
    formData.append('content', this.selectedResource!);
    formData.append('containerName', "resources");

    this.isUploading = true;
    this.uploadProgress = 0;

    this.courseServices.uploadContent(this.courseid, formData).subscribe({
      next: event => {
        if (event.type === HttpEventType.UploadProgress) {
          this.uploadProgress = Math.round(100 * event.loaded / (event.total || 1));
          this.cdr.detectChanges();
        }

        if (event.type === HttpEventType.Response) {
          if (this.resourceFileInput)
            this.resourceFileInput.value = '';
          this.isUploading = false;
          this.selectedResource = null;
          Swal.fire('Success', 'Resource uploaded successfully', 'success');
          this.loadCourseContents();
          this.cdr.detectChanges();
        }
      },
      error: err => {
        Swal.fire('Failed', err.error, 'error');
      }
    })
  }

  deleteResourse(resourceId: number): void {
    if (this.resources.length > 0) {
      if (this.resources.find(r => r.id == resourceId)) {
        if (this.resources.length == 1) {
          Swal.fire('validator', 'Atleast one resource must be present', 'warning');
          return;
        }
        else {
          Swal.fire({
            title: "Are you sure?",
            text: 'this resource will be removed',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'yes',
            cancelButtonText: 'no',
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6'
          }).then((result) => {
            if (result.isConfirmed) {
              this.courseServices.deleteCourseContents(resourceId).subscribe({
                next: () => {
                  Swal.fire('Success', 'Resource deleted successfully', 'success');
                  this.resources = this.resources.filter(r => r.id != resourceId);
                  this.cdr.markForCheck();
                },
                error: (err) => {
                  Swal.fire('Failed!', 'Failed to delete the resource', 'error');
                }
              })
            }
          });
        }
      }
      else {
        Swal.fire('Validator', 'Delete option is not available for this resource', 'warning');
        return;
      }
    }

  }

  submitForApproval(): void {
    this.courseServices.UpdateCoursesStatustoPending(this.courseid).subscribe({
      next: () => {
        Swal.fire('Success!', 'Course Submitted for approval', 'success');
        this.router.navigate(['instructor-courses']);
        this.cdr.markForCheck();
      },
      error: () => Swal.fire('Failed!', 'Failed to Submit the Course for approval', 'error')
    })
  }
}
