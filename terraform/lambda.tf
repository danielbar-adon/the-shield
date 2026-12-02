data "archive_file" "lambda_zip" {
  type        = "zip"
  source_file = "${path.module}/../lambda-mri/handler.py"
  output_path = "${path.module}/lambda_mri.zip"
}

resource "aws_iam_role" "lambda_role" {
  name = "${lower(var.project_name)}-lambda-mri-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = {
        Service = "lambda.amazonaws.com"
      }
    }]
  })
}

resource "aws_iam_role_policy_attachment" "lambda_logs" {
  role       = aws_iam_role.lambda_role.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

resource "aws_iam_role_policy" "lambda_s3_policy" {
  name = "${lower(var.project_name)}-lambda-s3-policy"
  role = aws_iam_role.lambda_role.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = [
        "s3:GetObject",
        "s3:PutObject"
      ]
      Resource = "${aws_s3_bucket.mri_storage.arn}/*"
    }]
  })
}

resource "aws_lambda_function" "mri_compressor" {
  filename         = data.archive_file.lambda_zip.output_path
  function_name    = "${lower(var.project_name)}-mri-compressor"
  role             = aws_iam_role.lambda_role.arn
  handler          = "handler.lambda_handler"
  runtime          = "python3.11"
  source_code_hash = data.archive_file.lambda_zip.output_base64sha256
  timeout          = 30
}

resource "aws_lambda_permission" "allow_s3" {
  statement_id  = "AllowExecutionFromS3Bucket"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.mri_compressor.function_name
  principal     = "s3.amazonaws.com"
  source_arn    = aws_s3_bucket.mri_storage.arn
}

resource "aws_s3_bucket_notification" "bucket_notification" {
  bucket = aws_s3_bucket.mri_storage.id

  lambda_function {
    lambda_function_arn = aws_lambda_function.mri_compressor.arn
    events              = ["s3:ObjectCreated:*"]
    filter_prefix       = "uploads/"
  }

  depends_on = [aws_lambda_permission.allow_s3]
}

output "mri_s3_bucket_name" {
  value = aws_s3_bucket.mri_storage.id
}
