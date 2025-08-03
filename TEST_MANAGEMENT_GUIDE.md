# Test Management Guide

## Overview
This guide explains how to create, manage, and organize tests and questions in the Mock Test application.

## Test Creation Flow

### Step 1: Create a Test

#### Option A: Create Single Test
1. **Navigate to Admin Panel** → **Tests Tab**
2. **Click "Add New Test"**
3. **Fill in the required information:**
   - **Title**: Descriptive name for the test
   - **Subject**: Main subject area (e.g., Mathematics, Science, English)
   - **Exam Type**: Type of exam (e.g., JEE, NEET, CAT, UPSC)
   - **Duration**: Time limit in minutes
   - **Difficulty Level**: Easy, Medium, or Hard
   - **Test Type**: Free or Paid
   - **Price**: Required for paid tests (minimum ₹1)
   - **Target Exam**: Optional - specific exam preparation
   - **Status**: Active or Inactive

4. **Click "Create Test"**
5. **Success Message**: "Test created! You can now add questions to this test."

#### Option B: Bulk Create Tests
1. **Navigate to Admin Panel** → **Tests Tab**
2. **Click "Bulk Create Tests"**
3. **Prepare JSON format:**
```json
[
  {
    "title": "Sample Test 1",
    "subject": "Mathematics",
    "examType": "JEE Main",
    "duration": 60,
    "type": "Free",
    "level": "medium",
    "isActive": true
  },
  {
    "title": "Sample Test 2",
    "subject": "Physics",
    "examType": "NEET",
    "duration": 90,
    "type": "Paid",
    "level": "hard",
    "price": 50,
    "isActive": true
  }
]
```
4. **Paste JSON and click "Preview Tests"** to validate
5. **Click "Create Tests"** to create all tests at once
6. **Success Message**: Shows number of successfully created tests

### Step 2: Add Questions to Test
1. **Find your test** in the Tests list
2. **Click "Manage Questions"**
3. **Use the Question Management Interface:**
   - **Search**: Find questions by text
   - **Filter**: Filter by subject and difficulty level
   - **Bulk Selection**: Use buttons to select multiple questions
   - **Individual Selection**: Check/uncheck specific questions

4. **Bulk Selection Options:**
   - **Select All**: Choose all filtered questions
   - **Deselect All**: Clear all selections
   - **Select by Level**: Easy, Medium, Hard
   - **Select by Subject**: Choose questions from specific subjects

5. **Click "Save Changes"**

### Step 3: Activate the Test
1. **Edit the test** if needed
2. **Set Status to "Active"**
3. **Save changes**

## Question Management

### Adding Individual Questions
1. **Navigate to Admin Panel** → **Questions Tab**
2. **Click "Add Question"**
3. **Fill in question details:**
   - **Question Text**: The actual question
   - **Options**: 4 multiple choice options
   - **Correct Option**: Index of correct answer (0-3)
   - **Explanation**: Optional explanation for the answer
   - **Subject**: Subject category
   - **Level**: Difficulty level

### Bulk Upload Questions
1. **Navigate to Admin Panel** → **Questions Tab**
2. **Click "Bulk Upload"**
3. **Prepare JSON format:**
```json
[
  {
    "questionText": "What is 2 + 2?",
    "options": ["3", "4", "5", "6"],
    "correctOption": 1,
    "explanation": "2 + 2 = 4",
    "subject": "Mathematics",
    "level": "easy"
  }
]
```
4. **Paste JSON and click "Upload Questions"**

## Best Practices

### Test Structure
- **Question Count**: 10-50 questions per test
- **Difficulty Mix**: Include easy, medium, and hard questions
- **Subject Coverage**: Mix different subjects if applicable
- **Time Management**: Allow 1-2 minutes per question

### Bulk Test Creation Best Practices
- **Batch Size**: Create 5-20 tests per batch for optimal performance
- **Consistent Format**: Use consistent naming conventions for titles
- **Validation**: Always preview tests before creating to catch errors
- **Backup**: Keep a copy of your JSON data for reference
- **Testing**: Create a small batch first to test the format

### Question Quality
- **Clear Language**: Use simple, clear language
- **Balanced Options**: Make all options plausible
- **Single Concept**: Focus on one concept per question
- **Proper Explanation**: Provide helpful explanations

### Test Organization
- **Logical Flow**: Arrange questions from easy to hard
- **Subject Grouping**: Group related subjects together
- **Consistent Format**: Maintain consistent question format

## Common Issues and Solutions

### Test Creation Fails
- **Check Required Fields**: Ensure all required fields are filled
- **Validate Price**: Paid tests must have price ≥ ₹1
- **Check Duration**: Duration must be ≥ 1 minute
- **Server Connection**: Ensure backend is running

### Bulk Test Creation Issues
- **JSON Format**: Ensure valid JSON format with proper brackets and commas
- **Array Structure**: Data must be an array of test objects
- **Validation Errors**: Check the error list for specific issues
- **Partial Success**: Some tests may succeed while others fail
- **Large Batches**: Break large batches into smaller chunks if needed

### Question Management Issues
- **No Questions Found**: Check search/filter criteria
- **Selection Not Saving**: Ensure you click "Save Changes"
- **Duplicate Questions**: Use search to avoid duplicates

### Test Activation Issues
- **Test Not Visible**: Check if status is "Active"
- **No Questions**: Ensure test has questions assigned
- **User Access**: Verify user permissions

## Advanced Features

### Question Filtering
- **Search by Text**: Find questions containing specific words
- **Filter by Subject**: Show questions from specific subjects
- **Filter by Level**: Show questions by difficulty level
- **Combined Filters**: Use multiple filters together

### Bulk Operations
- **Select All**: Choose all visible questions
- **Select by Criteria**: Choose questions by level or subject
- **Deselect All**: Clear all selections
- **Save Changes**: Apply all selections at once

### Test Analytics
- **Question Count**: See how many questions are selected
- **Subject Distribution**: View question distribution by subject
- **Difficulty Distribution**: View question distribution by level
- **Test Preview**: See test structure before activation

## Troubleshooting

### Backend Issues
1. **Check Server Status**: Ensure backend is running
2. **Database Connection**: Verify MongoDB connection
3. **API Endpoints**: Check if all endpoints are accessible
4. **Authentication**: Ensure admin authentication is working

### Frontend Issues
1. **Browser Console**: Check for JavaScript errors
2. **Network Tab**: Verify API calls are successful
3. **Local Storage**: Clear cache if needed
4. **Component State**: Check if state is properly managed

### Data Issues
1. **Validation Errors**: Check form validation messages
2. **Missing Data**: Ensure all required data is present
3. **Data Format**: Verify data format matches expected schema
4. **Permissions**: Check user/admin permissions

## Support

If you encounter issues not covered in this guide:
1. **Check Console Logs**: Look for error messages
2. **Review Network Requests**: Check API call responses
3. **Verify Data**: Ensure data is in correct format
4. **Contact Support**: Reach out to development team

---

**Last Updated**: December 2024
**Version**: 1.0 