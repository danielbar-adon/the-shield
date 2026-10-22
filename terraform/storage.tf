resource "aws_ecr_repository" "auth_service" {
  name                 = "${lower(var.project_name)}-auth-service"
  image_tag_mutability = "MUTABLE"

  tags = {
    Name = "${var.project_name}-auth-ecr"
  }
}

resource "aws_ecr_repository" "listings_service" {
  name                 = "${lower(var.project_name)}-listings-service"
  image_tag_mutability = "MUTABLE"

  tags = {
    Name = "${var.project_name}-listings-ecr"
  }
}

resource "aws_ecr_repository" "worker_service" {
  name                 = "${lower(var.project_name)}-worker-service"
  image_tag_mutability = "MUTABLE"

  tags = {
    Name = "${var.project_name}-worker-ecr"
  }
}

resource "aws_s3_bucket" "mri_storage" {
  bucket        = "${lower(var.project_name)}-mri-storage-bucket"
  force_destroy = true

  tags = {
    Name = "${var.project_name}-mri-s3"
  }
}
