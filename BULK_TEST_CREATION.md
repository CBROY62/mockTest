# Bulk Test Creation Feature

## Overview

The bulk test creation feature allows administrators to create multiple tests at once using JSON format, significantly improving efficiency when setting up large numbers of tests.

## Features

- **JSON-based bulk creation**: Create multiple tests using a single JSON payload
- **Validation**: Comprehensive validation with detailed error messages
- **Preview functionality**: Preview tests before creation
- **Partial success handling**: Some tests may succeed while others fail
- **Template support**: Load sample templates to get started quickly

## How to Use

### 1. Access the Feature

1. Navigate to **Admin Panel** → **Tests Tab**
2. Click **"Bulk Create Tests"** button

### 2. Prepare Your Data

Use the following JSON format:

```json
[
  {
    "title": "Test Title",
    "subject": "Subject Name",
    "examType": "Exam Type",
    "duration": 60,
    "type": "Free",
    "level": "medium",
    "isActive": true
  }
]
```

### 3. Required Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | Test title |
| `subject` | string | Yes | Subject name |
| `examType` | string | Yes | Type of exam (e.g., JEE, NEET) |
| `duration` | number | Yes | Duration in minutes (≥1) |
| `type` | string | Yes | "Free" or "Paid" |
| `level` | string | Yes | "easy", "medium", or "hard" |
| `price` | number | No* | Price for paid tests (≥1) |
| `targetExam` | string | No | Target exam ID |
| `isActive` | boolean | No | Test status (default: true) |

*Required only for paid tests

### 4. Sample Templates

#### Basic Free Test
```json
{
  "title": "Mathematics Practice Test",
  "subject": "Mathematics",
  "examType": "JEE Main",
  "duration": 60,
  "type": "Free",
  "level": "medium",
  "isActive": true
}
```

#### Paid Test
```json
{
  "title": "Advanced Physics Test",
  "subject": "Physics",
  "examType": "NEET",
  "duration": 90,
  "type": "Paid",
  "level": "hard",
  "price": 50,
  "isActive": true
}
```

#### Complete Example
```json
[
  {
    "title": "Mathematics Practice Test 1",
    "subject": "Mathematics",
    "examType": "JEE Main",
    "duration": 60,
    "type": "Free",
    "level": "easy",
    "isActive": true
  },
  {
    "title": "Physics Advanced Test",
    "subject": "Physics",
    "examType": "NEET",
    "duration": 90,
    "type": "Paid",
    "level": "hard",
    "price": 75,
    "isActive": true
  },
  {
    "title": "Chemistry Practice Test",
    "subject": "Chemistry",
    "examType": "JEE Advanced",
    "duration": 120,
    "type": "Free",
    "level": "medium",
    "isActive": false
  }
]
```

## API Endpoint

### POST /api/admin/tests/bulk

**Headers:**
```
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "tests": [
    {
      "title": "Test Title",
      "subject": "Subject",
      "examType": "Exam Type",
      "duration": 60,
      "type": "Free",
      "level": "medium",
      "isActive": true
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "created": [...],
    "errors": [...],
    "total": 3,
    "successful": 2,
    "failed": 1
  }
}
```

## Validation Rules

### Required Fields
- All required fields must be present and non-empty
- Duration must be at least 1 minute
- For paid tests, price must be at least ₹1

### Field Validation
- `type` must be "Free" or "Paid"
- `level` must be "easy", "medium", or "hard"
- `duration` must be a positive number
- `price` must be a positive number for paid tests

### Error Handling
- Individual test validation errors are reported
- Partial success is supported
- Detailed error messages for each failed test

## Best Practices

### 1. Data Preparation
- Use consistent naming conventions
- Validate your JSON format before uploading
- Keep batch sizes reasonable (5-20 tests per batch)

### 2. Testing
- Start with a small batch to test the format
- Use the preview feature before creating
- Keep backups of your JSON data

### 3. Performance
- Large batches may take longer to process
- Consider breaking very large batches into smaller chunks
- Monitor the response for any failed tests

### 4. Error Handling
- Check the error list for specific issues
- Fix validation errors before retrying
- Some tests may succeed while others fail

## Troubleshooting

### Common Issues

1. **Invalid JSON Format**
   - Ensure proper JSON syntax
   - Check for missing commas or brackets
   - Validate JSON using online tools

2. **Validation Errors**
   - Check required fields are present
   - Ensure duration is ≥ 1 minute
   - Verify price is ≥ ₹1 for paid tests

3. **Partial Failures**
   - Some tests may succeed while others fail
   - Check individual error messages
   - Fix issues and retry failed tests

4. **Large Batch Issues**
   - Break large batches into smaller chunks
   - Monitor server performance
   - Consider using individual test creation for very large batches

### Error Messages

| Error | Cause | Solution |
|-------|-------|----------|
| "Title is required" | Missing or empty title | Add a valid title |
| "Duration must be at least 1 minute" | Invalid duration | Set duration ≥ 1 |
| "Price must be at least ₹1 for paid tests" | Invalid price for paid test | Set price ≥ 1 |
| "Type must be Free or Paid" | Invalid test type | Use "Free" or "Paid" |
| "Level must be easy, medium, or hard" | Invalid difficulty level | Use valid level |

## Integration

### Frontend Integration
The feature is integrated into the Admin Panel with:
- Modal-based interface
- Real-time validation
- Preview functionality
- Error reporting

### Backend Integration
The feature includes:
- RESTful API endpoint
- Comprehensive validation
- Transaction handling
- Error reporting

## Security

- Admin authentication required
- Input validation and sanitization
- Rate limiting considerations
- Audit trail for bulk operations

## Future Enhancements

Potential improvements:
- CSV import support
- Excel file upload
- Template library
- Batch scheduling
- Advanced validation rules
- Import/export functionality

## Support

For issues or questions:
1. Check the validation error messages
2. Review the JSON format requirements
3. Test with smaller batches
4. Contact the development team

---

**Version**: 1.0  
**Last Updated**: December 2024 