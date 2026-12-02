import json
import gzip
import urllib.parse
import boto3

s3_client = boto3.client('s3')

def lambda_handler(event, context):
    bucket_name = event['Records'][0]['s3']['bucket']['name']
    object_key = urllib.parse.unquote_plus(event['Records'][0]['s3']['object']['key'], encoding='utf-8')
    
    if not object_key.startswith('uploads/'):
        print(f"Skipping file {object_key} - not in uploads folder.")
        return {'statusCode': 200, 'body': 'Skipped'}

    print(f"Processing MRI scan: {object_key} from bucket: {bucket_name}")

    try:
        response = s3_client.get_object(Bucket=bucket_name, Key=object_key)
        file_content = response['Body'].read()

        compressed_content = gzip.compress(file_content)

        file_name = object_key.split('/')[-1]
        new_key = f"compressed/{file_name}.gz"

        s3_client.put_object(
            Bucket=bucket_name,
            Key=new_key,
            Body=compressed_content,
            ContentType='application/gzip'
        )

        print(f"Successfully compressed and saved to: {new_key}")
        return {
            'statusCode': 200,
            'body': json.dumps(f'MRI file compressed successfully: {new_key}')
        }

    except Exception as e:
        print(f"Error processing file {object_key}: {str(e)}")
        raise e
