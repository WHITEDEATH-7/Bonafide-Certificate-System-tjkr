### Test the Backend API

You can test the API using tools like Postman, Thunder Client, or curl.

#### 1. Test Login (Student)
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "enrollmentId": "U20230001",
  "password": "student123"
}
```

#### 2. Test Login (HOD)
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "enrollmentId": "HOD001",
  "password": "hod123"
}
```

#### 3. Submit Bonafide Request (Student)
```bash
POST http://localhost:5000/api/requests/create
Authorization: Bearer <student_token>
Content-Type: multipart/form-data

{
  "fatherName": "Robert Doe",
  "semester": "VII",
  "phoneNumber": "9876543210",
  "reason": "Internship application at TechCorp",
  "receipt": <file>
}
```

#### 4. View My Requests (Student)
```bash
GET http://localhost:5000/api/requests/my-requests
Authorization: Bearer <student_token>
```

#### 5. View Pending Requests (HOD)
```bash
GET http://localhost:5000/api/admin/hod/pending
Authorization: Bearer <hod_token>
```

#### 6. Approve Request (HOD)
```bash
PATCH http://localhost:5000/api/admin/hod/approve/<request_id>
Authorization: Bearer <hod_token>
Content-Type: application/json

{
  "remarks": "Recommended for approval"
}
```

#### 7. View Pending Requests (Registrar)
```bash
GET http://localhost:5000/api/admin/reg/pending
Authorization: Bearer <registrar_token>
```

#### 8. Final Approval (Registrar)
```bash
PATCH http://localhost:5000/api/admin/reg/approve/<request_id>
Authorization: Bearer <registrar_token>
Content-Type: application/json

{
  "remarks": "Approved by Registrar"
}
```

#### 9. Get Dashboard Stats
```bash
GET http://localhost:5000/api/admin/stats
Authorization: Bearer <hod_or_registrar_token>
```
