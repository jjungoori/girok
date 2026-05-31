# Girok 유지보수 메모

## 프로젝트 개요

- 스택: Vite, React, Firebase Authentication, Cloud Firestore, Firebase Hosting
- 주요 기능:
  - 학생/선생님 계정 유형 선택
  - 학생 학습 기록 저장
  - 선생님이 학생 이메일로 학생 연결
  - 학생 제출 기록 승인/반려
  - 숙제 부과 및 완료 표시

## 중요한 Firebase 설정

이 프로젝트의 Firestore 데이터베이스 ID는 `(default)`가 아니라 `default`이다.

반드시 다음 설정이 유지되어야 한다.

```env
VITE_FIRESTORE_DATABASE_ID=default
```

[src/firebase.js](./src/firebase.js)는 이 값을 사용해 Firestore에 연결한다.

```js
const firestoreDatabaseId = import.meta.env.VITE_FIRESTORE_DATABASE_ID || "(default)";
export const db = getFirestore(app, firestoreDatabaseId);
```

[firebase.json](./firebase.json)도 같은 DB ID에 규칙과 인덱스를 배포하도록 명시되어야 한다.

```json
"firestore": [
  {
    "database": "default",
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  }
]
```

이 설정이 빠지면 앱이 존재하지 않는 `(default)` DB에 접속하거나, 규칙이 실제 `default` DB에 적용되지 않아 Firestore 쓰기가 실패한다.

## 과거 장애 원인

증상:

- Google 로그인 또는 이메일 회원가입은 되지만 Firestore에 문서가 생성되지 않음
- 선생님이 학생 이메일을 입력해도 “없는 학생”으로 처리됨
- Firestore 콘솔에서 `users`, `emailIndex` 변화가 없음

원인:

1. 실제 DB는 `projects/girok-student-records/databases/default`였지만 앱은 기본 SDK 설정으로 `(default)` DB에 접속했다.
2. `(default)` DB가 없어서 Firestore REST 테스트에서 `404 The database (default) does not exist`가 발생했다.
3. 앱을 `default` DB로 바꾼 뒤에도 `firebase.json`에 DB ID가 명시되지 않으면 규칙 배포가 맞지 않아 `403 Missing or insufficient permissions`가 발생할 수 있었다.

해결:

- `.env.local`에 `VITE_FIRESTORE_DATABASE_ID=default` 추가
- `src/firebase.js`에서 `getFirestore(app, firestoreDatabaseId)` 사용
- `firebase.json`의 `firestore` 설정을 배열로 바꾸고 `"database": "default"` 명시
- Firestore 규칙과 Hosting을 다시 배포

## 핵심 데이터 구조

### 사용자 프로필

```text
users/{uid}
```

필드 예:

- `displayName`
- `email`
- `emailKey`
- `role`
- `updatedAt`

### 이메일 인덱스

```text
emailIndex/{lowercaseEmail}
```

선생님이 학생 이메일로 기존 가입 학생을 찾을 때 사용한다.

필드 예:

- `uid`
- `email`
- `displayName`
- `updatedAt`

### 선생님-학생 연결

```text
teacherStudents/{teacherUid}/students/{studentUid}
studentTeachers/{studentUid}/teachers/{teacherUid}
```

### 초대

```text
teacherInvites/{studentEmailKey}/teachers/{teacherUid}
```

학생이 아직 가입하지 않았을 때 생성된다. 학생이 같은 이메일로 로그인하면 `claimTeacherInvites()`가 연결 문서를 만든다.

### 학생 기록

```text
users/{studentUid}/logs/{dateKey}
users/{studentUid}/submissions/{submissionId}
users/{studentUid}/assignments/{assignmentId}
```

## 중요한 코드 위치

- Firebase 초기화: [src/firebase.js](./src/firebase.js)
- 인증, 프로필 생성, 이메일 인덱스 생성: [src/App.jsx](./src/App.jsx)의 `ensureProfile`
- 초대 수락: [src/App.jsx](./src/App.jsx)의 `claimTeacherInvites`
- 학생 추가: [src/App.jsx](./src/App.jsx)의 `addStudent`
- Firestore 보안 규칙: [firestore.rules](./firestore.rules)
- 배포 설정: [firebase.json](./firebase.json)

## 로컬 개발

설치:

```powershell
npm install
```

개발 서버:

```powershell
npm run dev
```

빌드:

```powershell
npm run build
```

## 배포

Firestore 규칙과 인덱스:

```powershell
firebase deploy --only firestore --project girok-student-records
```

Hosting:

```powershell
firebase deploy --only hosting --project girok-student-records
```

둘 다 배포:

```powershell
firebase deploy --only "hosting,firestore" --project girok-student-records
```

## 검증 체크리스트

1. 실제 DB ID 확인

```powershell
firebase firestore:databases:list --project girok-student-records
```

기대값:

```text
projects/girok-student-records/databases/default
```

2. 빌드 확인

```powershell
npm run build
```

3. 배포된 페이지가 최신 번들을 로드하는지 확인

```powershell
(Invoke-WebRequest -UseBasicParsing https://girok-student-records.web.app).Content
```

4. 실제 앱에서 Google 로그인 후 Firestore 콘솔의 `default` DB에 다음 문서가 생기는지 확인

```text
users/{uid}
emailIndex/{email}
```

## 문제 해결

### 로그인은 되는데 Firestore에 변화가 없음

우선 확인할 것:

- `.env.local`에 `VITE_FIRESTORE_DATABASE_ID=default`가 있는가
- `src/firebase.js`가 `getFirestore(app, firestoreDatabaseId)`를 쓰는가
- `firebase.json`의 Firestore 설정에 `"database": "default"`가 있는가
- `firebase deploy --only firestore --project girok-student-records`를 실행했는가
- 브라우저가 이전 Hosting 번들을 캐시하고 있지 않은가

### 선생님이 학생 이메일을 입력해도 없는 학생으로 나옴

확인할 것:

- 학생이 먼저 로그인해서 `emailIndex/{lowercaseEmail}` 문서가 생성됐는가
- 이메일이 소문자/공백 제거 기준으로 저장되는가
- 선생님이 입력한 이메일에 오타나 앞뒤 공백이 없는가

### Permission denied가 발생함

확인할 것:

- Firestore 규칙이 `default` DB에 배포됐는가
- 사용자가 로그인 상태인가
- `emailIndex` 생성 시 `request.resource.data.uid == request.auth.uid` 조건을 만족하는가

## 주의사항

- 이 프로젝트에는 `.git` 디렉터리가 없었다. 변경 이력 관리는 별도로 시작해야 한다.
- `.env.local`에는 Firebase Web App 설정이 들어 있다. 공개 클라이언트 키 성격이지만, 프로젝트별 설정이므로 임의 변경하지 않는다.
- `dist`는 `npm run build` 결과물이며 Hosting 배포 대상이다.
