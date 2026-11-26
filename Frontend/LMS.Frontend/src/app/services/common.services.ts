import { Injectable } from "@angular/core";
import { environment } from "../../environments/environments";
import { generateUploadUrl } from "../shared/models/common.model";
import { HttpClient } from "@angular/common/http";

@Injectable({ providedIn: 'root' })

export class CommonService {
    private apiUrl = environment.apiUrl + '/api/courses';

    constructor(private http: HttpClient) { }

    generateUploadUrl(formData: FormData) {
        return this.http.post<generateUploadUrl>(`${this.apiUrl}/generate-upload-url`, formData);
    }

    uploadBlockBlob(sasUrl: string, file: File) {
        return this.http.put(sasUrl, file, {headers: { 'x-ms-blob-type': 'BlockBlob'},
                                            reportProgress: true,
                                            observe: 'events'
                                            });
    }

    saveMetadata(formdata: FormData){
        return this.http.post(`${this.apiUrl}/metadata`, formdata);
    }
}