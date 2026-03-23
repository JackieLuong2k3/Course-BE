# Course Backend (ExpressJS)

Backend ExpressJS don gian cho du an Coursera mini voi 2 model:
- User
- Course

## 1) Cai dat

```bash
npm install
```

Tao file `.env` tu `.env.example`:

```bash
copy .env.example .env
```

Cap nhat `MONGO_URI` theo MongoDB cua ban.

## 2) Chay du an

```bash
npm run dev
```

## 3) API chinh

- `GET /` - health check
- `POST /api/auth/register` - dang ky tai khoan
- `POST /api/auth/login` - dang nhap lay JWT
- `POST /api/auth/logout` - dang xuat (client xoa token)
- `GET /api/auth/me` - lay thong tin user dang dang nhap
- `POST /api/users` - tao user
- `GET /api/users` - lay danh sach user
- `GET /api/users/:id` - lay user theo id
- `POST /api/users/:userId/enroll/:courseId` - user dang ky course
- `POST /api/courses` - tao course
- `GET /api/courses` - lay danh sach course
- `GET /api/courses/:id` - lay course theo id

## 4) Vi du body request

Tao user:

```json
{
  "name": "Nguyen Van A",
  "email": "a@example.com",
  "password": "123456",
  "role": "student"
}
```

Dang ky:

```json
{
  "name": "Nguyen Van B",
  "email": "b@example.com",
  "password": "123456",
  "role": "student"
}
```

Dang nhap:

```json
{
  "email": "b@example.com",
  "password": "123456"
}
```

Tao course:

```json
{
  "title": "NodeJS Tu Co Ban Den Nang Cao",
  "description": "Khoa hoc backend",
  "instructor": "PUT_USER_ID_INSTRUCTOR_HERE",
  "price": 199000,
  "isPublished": true
}
```

## 5) Seed data mau vao MongoDB

Chay lenh:

```bash
npm run seed
```

Script se:
- xoa du lieu cu trong `users` va `courses`
- tao 5 users (2 instructor, 2 student, 1 admin)
- tao 3 courses
- gan khoa hoc da dang ky cho 2 student
