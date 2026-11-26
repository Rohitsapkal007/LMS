using Azure.Storage;
using Azure.Storage.Blobs;
using Azure.Storage.Sas;
using DocumentFormat.OpenXml.Office2013.ExcelAc;
using LMS.Backend.DTOs.Domain.Course;
using LMS.Backend.Models.Domain;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using static LMS.Backend.DTOs.Domain.Course.UploadUrlResponseDto;

namespace LMS.Backend.Services
{
    public class BlobStorageService
    {
        private readonly IConfiguration _configuration;
        private string connString;

        public BlobStorageService(IConfiguration configuration)
        {
            _configuration = configuration;
            connString = _configuration["AzureBlobStorage:ConnectionString"];
        }

        public async Task<string> UploadFileAsync(IFormFile file, string containerName)
        {
            var fileName = $"{Guid.NewGuid()}_{file.FileName}";
            
            var blobServiceClient = new BlobServiceClient(connString);
            var containerClient = blobServiceClient.GetBlobContainerClient(containerName);

            await containerClient.CreateIfNotExistsAsync();
            var blobClient = containerClient.GetBlobClient(fileName);

            using var stream = file.OpenReadStream();
            await blobClient.UploadAsync(stream);

            return blobClient.Uri.ToString();
        }

        public async Task deleteFileAsync(string fileUrl)
        {
            var blobServiceClient = new BlobServiceClient(connString);

            var uri = new Uri(fileUrl);
            var path = uri.AbsolutePath.Trim('/');
            var parts = path.Split('/', 2);
            var containerName = Uri.UnescapeDataString(parts[0]);
            var blobName = Uri.UnescapeDataString(parts[1]);

            var blobClient = blobServiceClient.GetBlobContainerClient(containerName).GetBlobClient(blobName);

            await blobClient.DeleteIfExistsAsync();

        }

        public UploadUrlResponseDto GenerateUploadUrl(UploadCourseContentDto uploadCourseContentDto )
        {
            var blobServiceClient = new BlobServiceClient(connString);

            var bobContainerClient = blobServiceClient.GetBlobContainerClient(uploadCourseContentDto.containerName);
            bobContainerClient.CreateIfNotExists();

            var blobName = $"{Guid.NewGuid()}_{uploadCourseContentDto.fileName}";
            var blobClient = bobContainerClient.GetBlobClient(blobName);

            var blobSasBuilder = new BlobSasBuilder
            {
                BlobContainerName = uploadCourseContentDto.containerName,
                BlobName = blobName,
                Resource = "b",
                StartsOn = DateTimeOffset.UtcNow.AddMinutes(-15),
                ExpiresOn = DateTimeOffset.UtcNow.AddHours(1)
            };

            blobSasBuilder.SetPermissions(BlobSasPermissions.All);

            var sharedKeyCredential = new StorageSharedKeyCredential(blobServiceClient.AccountName, GetAccountKey(connString));

            var sasToken = blobSasBuilder.ToSasQueryParameters(sharedKeyCredential).ToString();

            return new UploadUrlResponseDto
            {
                BlobName = blobName,
                BlobUrl = blobClient.Uri.ToString(),
                SasUrl = $"{blobClient.Uri}?{sasToken}"
            }; ;
        }

        private string GetAccountKey(string connectionString)
        {
            return connectionString.Split(';').First(x => x.StartsWith("AccountKey=")).Replace("AccountKey=", "");
        }

        public string generateSasToken(string fileUrl, string permission)
        {
            var uri = new Uri(fileUrl);
            var segments = uri.AbsolutePath.Trim('/').Split('/');
            var containerName = segments[0];
            var blobName = segments[1];

            var blobServiceClient = new BlobServiceClient(connString);

            var blobSasBuilder = new BlobSasBuilder
            {
                BlobContainerName = containerName,
                BlobName = blobName,
                Resource = "b",
                StartsOn = DateTimeOffset.UtcNow.AddMinutes(-15),
                ExpiresOn = DateTimeOffset.UtcNow.AddHours(4)
            };

            if(permission == "Read")
            {
                blobSasBuilder.SetPermissions(BlobAccountSasPermissions.Read);
            }
            else
            {
                blobSasBuilder.SetPermissions(BlobAccountSasPermissions.All);
            }
            

            var sharedKeyCredential = new StorageSharedKeyCredential(blobServiceClient.AccountName, GetAccountKey(connString));

            var sasToken = blobSasBuilder.ToSasQueryParameters(sharedKeyCredential).ToString();

            return sasToken;
        }
    }
}
