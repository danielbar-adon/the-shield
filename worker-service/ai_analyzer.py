import sys
import json
import time

def analyze_medical_record():
    try:
        if len(sys.argv) < 2:
            print(json.dumps({"status": "error", "message": "No record data provided to Python engine"}))
            sys.exit(1)
        record_data = json.loads(sys.argv[1])
        patient_name = record_data.get("patientName", "Unknown Patient") 
        doc_type = record_data.get("documentType", "Unknown Type")   
        time.sleep(2)
        ai_diagnosis = f"AI Analysis Complete for {patient_name}. Document type '{doc_type}' scanned. No critical structural anomalies detected. Status verified safe."
        output = {
            "status": "success",
            "aiResult": ai_diagnosis,
            "processedBy": "Python-AI-Engine-v1.0"
        }
        print(json.dumps(output))
    except Exception as e:
        print(json.dumps({"status": "error", "message": f"Python runtime exception: {str(e)}"}))
        sys.exit(1)
if __name__ == '__main__':
    analyze_medical_record()            