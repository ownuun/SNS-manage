# EPIC-002: 프로필 관리 시스템

## Epic 개요

**Epic ID**: EPIC-002
**Epic Title**: 프로필 관리 시스템
**Epic Weight**: 15%
**Epic Description**: 프로필 생성, 수정, 삭제 - 뇌/손 레퍼런스 세트 관리

---

## 핵심 기능 요약

### 4.1 프로필 관리 시스템
- 여러 프로필 생성 가능 (예: 일상 계정, 전문가 계정)
- 각 프로필마다 뇌(지식) + 손(말투) 레퍼런스 세트 저장

### 사용자 플로우
1. 프로필 생성 (예: "일상 계정")
2. 뇌 레퍼런스 등록
3. 손 레퍼런스 등록

---

## 데이터베이스 스키마

### profiles (프로필)
```sql
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_created_at ON profiles(created_at DESC);
```

---

## 티켓 분해 (CRUD)

### TASK-002-001: 프로필 생성 (Create)
**Priority**: High
**Estimate**: 5 Story Points
**Dependencies**: None

#### 기능 요구사항
- 사용자가 새로운 프로필을 생성할 수 있어야 함
- 프로필 이름은 필수, 설명은 선택 사항
- 프로필 이름은 100자 이내
- 동일 사용자가 중복된 이름의 프로필을 생성할 수 없음

#### API 명세

**Endpoint**: `POST /api/profiles`

**Request Headers**:
```http
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request Body**:
```json
{
  "name": "일상 계정",
  "description": "일상적인 글쓰기를 위한 프로필"
}
```

**Response 201 Created**:
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "user_id": "123e4567-e89b-12d3-a456-426614174000",
    "name": "일상 계정",
    "description": "일상적인 글쓰기를 위한 프로필",
    "created_at": "2025-01-15T10:30:00Z",
    "updated_at": "2025-01-15T10:30:00Z"
  }
}
```

**Response 400 Bad Request**:
```json
{
  "success": false,
  "error": {
    "code": "INVALID_INPUT",
    "message": "프로필 이름은 필수입니다",
    "details": {
      "field": "name",
      "constraint": "required"
    }
  }
}
```

**Response 409 Conflict**:
```json
{
  "success": false,
  "error": {
    "code": "DUPLICATE_PROFILE_NAME",
    "message": "이미 동일한 이름의 프로필이 존재합니다",
    "details": {
      "field": "name",
      "value": "일상 계정"
    }
  }
}
```

#### UI 플로우

1. **진입점**: 프로필 목록 화면에서 "+ 새 프로필 만들기" 버튼 클릭
2. **프로필 생성 화면 표시**:
   ```html
   <div id="create-profile" class="screen">
       <h2>새 프로필 만들기</h2>
       <form id="create-profile-form">
           <div class="form-group">
               <label for="profile-name">프로필 이름 *</label>
               <input
                   type="text"
                   id="profile-name"
                   name="name"
                   placeholder="예: 일상 계정, 전문가 계정"
                   maxlength="100"
                   required
               >
               <span class="char-count">0/100</span>
           </div>

           <div class="form-group">
               <label for="profile-description">설명 (선택)</label>
               <textarea
                   id="profile-description"
                   name="description"
                   placeholder="이 프로필의 용도를 간단히 설명해주세요"
                   rows="3"
               ></textarea>
           </div>

           <div class="button-group">
               <button type="button" class="btn-secondary" onclick="showScreen('profile-list')">
                   취소
               </button>
               <button type="submit" class="btn-primary">
                   다음: 레퍼런스 등록
               </button>
           </div>
       </form>
   </div>
   ```

3. **폼 제출 처리**:
   - 입력 검증 (이름 필수, 길이 제한)
   - API 호출
   - 성공 시: 레퍼런스 등록 화면으로 이동 (EPIC-003 연계)
   - 실패 시: 에러 메시지 표시

4. **에러 처리**:
   - 중복 이름: "이미 동일한 이름의 프로필이 존재합니다"
   - 네트워크 오류: "프로필 생성에 실패했습니다. 다시 시도해주세요"

#### TDD 테스트 케이스

**Backend Tests** (`tests/unit/profiles/create-profile.test.ts`):

```typescript
describe('POST /api/profiles - 프로필 생성', () => {
  describe('성공 케이스', () => {
    test('유효한 이름과 설명으로 프로필을 생성할 수 있다', async () => {
      const response = await request(app)
        .post('/api/profiles')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          name: '일상 계정',
          description: '일상적인 글쓰기를 위한 프로필'
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        name: '일상 계정',
        description: '일상적인 글쓰기를 위한 프로필',
        user_id: expect.any(String)
      });
      expect(response.body.data.id).toMatch(UUID_REGEX);
    });

    test('설명 없이 이름만으로 프로필을 생성할 수 있다', async () => {
      const response = await request(app)
        .post('/api/profiles')
        .set('Authorization', `Bearer ${validToken}`)
        .send({ name: '전문가 계정' });

      expect(response.status).toBe(201);
      expect(response.body.data.description).toBeNull();
    });
  });

  describe('실패 케이스 - 입력 검증', () => {
    test('이름이 없으면 400 에러를 반환한다', async () => {
      const response = await request(app)
        .post('/api/profiles')
        .set('Authorization', `Bearer ${validToken}`)
        .send({ description: '설명만 있음' });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('INVALID_INPUT');
      expect(response.body.error.details.field).toBe('name');
    });

    test('이름이 100자를 초과하면 400 에러를 반환한다', async () => {
      const longName = 'a'.repeat(101);
      const response = await request(app)
        .post('/api/profiles')
        .set('Authorization', `Bearer ${validToken}`)
        .send({ name: longName });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('INVALID_INPUT');
    });

    test('이름이 빈 문자열이면 400 에러를 반환한다', async () => {
      const response = await request(app)
        .post('/api/profiles')
        .set('Authorization', `Bearer ${validToken}`)
        .send({ name: '   ' });

      expect(response.status).toBe(400);
    });
  });

  describe('실패 케이스 - 비즈니스 로직', () => {
    test('동일 사용자가 중복된 이름으로 프로필을 생성하면 409 에러를 반환한다', async () => {
      // 첫 번째 프로필 생성
      await request(app)
        .post('/api/profiles')
        .set('Authorization', `Bearer ${validToken}`)
        .send({ name: '일상 계정' });

      // 동일한 이름으로 두 번째 프로필 생성 시도
      const response = await request(app)
        .post('/api/profiles')
        .set('Authorization', `Bearer ${validToken}`)
        .send({ name: '일상 계정' });

      expect(response.status).toBe(409);
      expect(response.body.error.code).toBe('DUPLICATE_PROFILE_NAME');
    });

    test('다른 사용자는 같은 이름의 프로필을 생성할 수 있다', async () => {
      // 사용자 A가 프로필 생성
      await request(app)
        .post('/api/profiles')
        .set('Authorization', `Bearer ${tokenUserA}`)
        .send({ name: '일상 계정' });

      // 사용자 B가 같은 이름으로 프로필 생성
      const response = await request(app)
        .post('/api/profiles')
        .set('Authorization', `Bearer ${tokenUserB}`)
        .send({ name: '일상 계정' });

      expect(response.status).toBe(201);
    });
  });

  describe('실패 케이스 - 인증', () => {
    test('인증 토큰이 없으면 401 에러를 반환한다', async () => {
      const response = await request(app)
        .post('/api/profiles')
        .send({ name: '일상 계정' });

      expect(response.status).toBe(401);
    });

    test('유효하지 않은 토큰이면 401 에러를 반환한다', async () => {
      const response = await request(app)
        .post('/api/profiles')
        .set('Authorization', 'Bearer invalid_token')
        .send({ name: '일상 계정' });

      expect(response.status).toBe(401);
    });
  });
});
```

**Frontend Tests** (`tests/e2e/profiles/create-profile.spec.ts`):

```typescript
describe('프로필 생성 E2E', () => {
  test('사용자가 새 프로필을 성공적으로 생성할 수 있다', async ({ page }) => {
    await page.goto('/profiles');
    await page.click('button:has-text("+ 새 프로필 만들기")');

    await page.fill('#profile-name', '일상 계정');
    await page.fill('#profile-description', '일상적인 글쓰기용');
    await page.click('button:has-text("다음: 레퍼런스 등록")');

    // 레퍼런스 등록 화면으로 이동 확인
    await expect(page).toHaveURL(/\/profiles\/.*\/references/);
  });

  test('이름 없이 제출하면 에러 메시지를 표시한다', async ({ page }) => {
    await page.goto('/profiles/create');
    await page.click('button[type="submit"]');

    await expect(page.locator('.error-message')).toContainText('프로필 이름은 필수입니다');
  });

  test('100자를 초과하면 입력이 제한된다', async ({ page }) => {
    await page.goto('/profiles/create');

    const longText = 'a'.repeat(150);
    await page.fill('#profile-name', longText);

    const value = await page.inputValue('#profile-name');
    expect(value.length).toBe(100);
  });
});
```

#### 구현 체크리스트
- [ ] Database migration 작성
- [ ] Profile model 및 repository 구현
- [ ] POST /api/profiles endpoint 구현
- [ ] 입력 검증 로직 구현
- [ ] 중복 이름 검증 로직 구현
- [ ] Unit tests 작성 및 통과
- [ ] Integration tests 작성 및 통과
- [ ] Frontend 프로필 생성 폼 구현
- [ ] Frontend API 연동
- [ ] E2E tests 작성 및 통과
- [ ] API 문서 작성 (Swagger/OpenAPI)

---

### TASK-002-002: 프로필 목록 조회 (Read - List)
**Priority**: High
**Estimate**: 3 Story Points
**Dependencies**: None

#### 기능 요구사항
- 사용자는 자신이 생성한 모든 프로필 목록을 조회할 수 있어야 함
- 프로필 목록은 생성일 기준 내림차순 정렬
- 각 프로필의 뇌/손 레퍼런스 개수도 함께 표시 (추후 EPIC-003 연계)
- 페이지네이션 지원 (기본 20개씩)

#### API 명세

**Endpoint**: `GET /api/profiles`

**Request Headers**:
```http
Authorization: Bearer {jwt_token}
```

**Query Parameters**:
```
page: number (default: 1)
limit: number (default: 20, max: 100)
sort: string (default: 'created_at:desc')
```

**Response 200 OK**:
```json
{
  "success": true,
  "data": {
    "profiles": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "name": "일상 계정",
        "description": "일상적인 글쓰기를 위한 프로필",
        "brain_reference_count": 3,
        "hand_reference_count": 2,
        "created_at": "2025-01-15T10:30:00Z",
        "updated_at": "2025-01-15T10:30:00Z"
      },
      {
        "id": "660e8400-e29b-41d4-a716-446655440001",
        "name": "전문가 계정",
        "description": "기술 블로그 작성용",
        "brain_reference_count": 5,
        "hand_reference_count": 1,
        "created_at": "2025-01-14T09:20:00Z",
        "updated_at": "2025-01-14T09:20:00Z"
      }
    ],
    "pagination": {
      "current_page": 1,
      "total_pages": 1,
      "total_count": 2,
      "limit": 20
    }
  }
}
```

**Response 400 Bad Request**:
```json
{
  "success": false,
  "error": {
    "code": "INVALID_QUERY_PARAMS",
    "message": "limit은 1에서 100 사이의 값이어야 합니다",
    "details": {
      "field": "limit",
      "value": 150
    }
  }
}
```

#### UI 플로우

**프로필 목록 화면**:
```html
<div id="profile-list" class="screen">
    <div class="screen-header">
        <h1>내 프로필</h1>
        <button class="btn-primary" onclick="showScreen('create-profile')">
            + 새 프로필 만들기
        </button>
    </div>

    <p class="subtitle">프로필을 선택하거나 새로 만드세요</p>

    <div class="profile-grid" id="profile-grid">
        <!-- 동적으로 렌더링 -->
        <div class="profile-item" data-profile-id="550e8400-e29b-41d4-a716-446655440000">
            <div class="profile-header">
                <div class="profile-name">일상 계정</div>
                <div class="profile-actions">
                    <button class="icon-btn" onclick="editProfile(event, '550e8400...')">
                        <i class="icon-edit"></i>
                    </button>
                    <button class="icon-btn" onclick="deleteProfile(event, '550e8400...')">
                        <i class="icon-delete"></i>
                    </button>
                </div>
            </div>
            <div class="profile-description">일상적인 글쓰기를 위한 프로필</div>
            <div class="profile-meta">
                <span class="meta-item">
                    <i class="icon-brain"></i> 뇌 레퍼런스 3개
                </span>
                <span class="meta-item">
                    <i class="icon-hand"></i> 손 레퍼런스 2개
                </span>
            </div>
            <div class="profile-footer">
                <button class="btn-secondary full-width" onclick="selectProfile('550e8400...')">
                    이 프로필로 글쓰기
                </button>
            </div>
        </div>
    </div>

    <!-- 프로필이 없을 때 -->
    <div id="empty-state" class="empty-state" style="display: none;">
        <i class="icon-profile-empty"></i>
        <h3>아직 프로필이 없습니다</h3>
        <p>첫 프로필을 만들어 나만의 AI 글쓰기를 시작하세요</p>
        <button class="btn-primary" onclick="showScreen('create-profile')">
            첫 프로필 만들기
        </button>
    </div>
</div>
```

**JavaScript 렌더링 로직**:
```javascript
async function loadProfiles() {
    try {
        const response = await fetch('/api/profiles', {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.error.message);
        }

        const { profiles } = result.data;
        const grid = document.getElementById('profile-grid');
        const emptyState = document.getElementById('empty-state');

        if (profiles.length === 0) {
            grid.style.display = 'none';
            emptyState.style.display = 'flex';
            return;
        }

        grid.innerHTML = profiles.map(profile => `
            <div class="profile-item" data-profile-id="${profile.id}">
                <div class="profile-header">
                    <div class="profile-name">${escapeHtml(profile.name)}</div>
                    <div class="profile-actions">
                        <button class="icon-btn" onclick="editProfile(event, '${profile.id}')">
                            <i class="icon-edit"></i>
                        </button>
                        <button class="icon-btn" onclick="deleteProfile(event, '${profile.id}')">
                            <i class="icon-delete"></i>
                        </button>
                    </div>
                </div>
                ${profile.description ? `<div class="profile-description">${escapeHtml(profile.description)}</div>` : ''}
                <div class="profile-meta">
                    <span class="meta-item">
                        <i class="icon-brain"></i> 뇌 레퍼런스 ${profile.brain_reference_count}개
                    </span>
                    <span class="meta-item">
                        <i class="icon-hand"></i> 손 레퍼런스 ${profile.hand_reference_count}개
                    </span>
                </div>
                <div class="profile-footer">
                    <button class="btn-secondary full-width" onclick="selectProfile('${profile.id}')">
                        이 프로필로 글쓰기
                    </button>
                </div>
            </div>
        `).join('');

    } catch (error) {
        showError('프로필 목록을 불러오는데 실패했습니다');
    }
}
```

#### TDD 테스트 케이스

**Backend Tests** (`tests/unit/profiles/list-profiles.test.ts`):

```typescript
describe('GET /api/profiles - 프로필 목록 조회', () => {
  describe('성공 케이스', () => {
    test('사용자의 모든 프로필을 조회할 수 있다', async () => {
      // Setup: 3개의 프로필 생성
      await createProfile(userId, { name: '프로필 1' });
      await createProfile(userId, { name: '프로필 2' });
      await createProfile(userId, { name: '프로필 3' });

      const response = await request(app)
        .get('/api/profiles')
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.profiles).toHaveLength(3);
      expect(response.body.data.pagination.total_count).toBe(3);
    });

    test('프로필이 생성일 기준 내림차순으로 정렬된다', async () => {
      // Setup: 시간 간격을 두고 프로필 생성
      const profile1 = await createProfile(userId, { name: '첫번째' });
      await delay(100);
      const profile2 = await createProfile(userId, { name: '두번째' });
      await delay(100);
      const profile3 = await createProfile(userId, { name: '세번째' });

      const response = await request(app)
        .get('/api/profiles')
        .set('Authorization', `Bearer ${validToken}`);

      const profiles = response.body.data.profiles;
      expect(profiles[0].id).toBe(profile3.id);
      expect(profiles[1].id).toBe(profile2.id);
      expect(profiles[2].id).toBe(profile1.id);
    });

    test('다른 사용자의 프로필은 조회되지 않는다', async () => {
      await createProfile(userAId, { name: '사용자A 프로필' });
      await createProfile(userBId, { name: '사용자B 프로필' });

      const response = await request(app)
        .get('/api/profiles')
        .set('Authorization', `Bearer ${tokenUserA}`);

      expect(response.body.data.profiles).toHaveLength(1);
      expect(response.body.data.profiles[0].name).toBe('사용자A 프로필');
    });

    test('프로필이 없으면 빈 배열을 반환한다', async () => {
      const response = await request(app)
        .get('/api/profiles')
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.profiles).toEqual([]);
      expect(response.body.data.pagination.total_count).toBe(0);
    });
  });

  describe('페이지네이션', () => {
    beforeEach(async () => {
      // 25개의 프로필 생성
      for (let i = 1; i <= 25; i++) {
        await createProfile(userId, { name: `프로필 ${i}` });
      }
    });

    test('기본 페이지네이션 (20개)으로 첫 페이지를 조회한다', async () => {
      const response = await request(app)
        .get('/api/profiles')
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.body.data.profiles).toHaveLength(20);
      expect(response.body.data.pagination).toMatchObject({
        current_page: 1,
        total_pages: 2,
        total_count: 25,
        limit: 20
      });
    });

    test('page 파라미터로 두 번째 페이지를 조회한다', async () => {
      const response = await request(app)
        .get('/api/profiles?page=2')
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.body.data.profiles).toHaveLength(5);
      expect(response.body.data.pagination.current_page).toBe(2);
    });

    test('limit 파라미터로 조회 개수를 조정할 수 있다', async () => {
      const response = await request(app)
        .get('/api/profiles?limit=10')
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.body.data.profiles).toHaveLength(10);
      expect(response.body.data.pagination.limit).toBe(10);
    });

    test('limit이 100을 초과하면 400 에러를 반환한다', async () => {
      const response = await request(app)
        .get('/api/profiles?limit=150')
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('INVALID_QUERY_PARAMS');
    });
  });

  describe('레퍼런스 카운트', () => {
    test('각 프로필의 뇌/손 레퍼런스 개수가 포함된다', async () => {
      const profile = await createProfile(userId, { name: '테스트' });

      // 뇌 레퍼런스 3개, 손 레퍼런스 2개 추가
      await addBrainReferences(profile.id, 3);
      await addHandReferences(profile.id, 2);

      const response = await request(app)
        .get('/api/profiles')
        .set('Authorization', `Bearer ${validToken}`);

      const profileData = response.body.data.profiles[0];
      expect(profileData.brain_reference_count).toBe(3);
      expect(profileData.hand_reference_count).toBe(2);
    });
  });

  describe('인증', () => {
    test('인증 토큰이 없으면 401 에러를 반환한다', async () => {
      const response = await request(app).get('/api/profiles');
      expect(response.status).toBe(401);
    });
  });
});
```

**Frontend Tests** (`tests/e2e/profiles/list-profiles.spec.ts`):

```typescript
describe('프로필 목록 조회 E2E', () => {
  test('프로필 목록이 화면에 표시된다', async ({ page }) => {
    await page.goto('/profiles');

    await expect(page.locator('.profile-item')).toHaveCount(2);
    await expect(page.locator('.profile-name').first()).toContainText('일상 계정');
  });

  test('프로필이 없으면 빈 상태 메시지가 표시된다', async ({ page }) => {
    // 프로필이 없는 사용자로 로그인
    await loginAsNewUser(page);
    await page.goto('/profiles');

    await expect(page.locator('.empty-state')).toBeVisible();
    await expect(page.locator('.empty-state h3')).toContainText('아직 프로필이 없습니다');
  });

  test('프로필 카드에 레퍼런스 개수가 표시된다', async ({ page }) => {
    await page.goto('/profiles');

    const firstProfile = page.locator('.profile-item').first();
    await expect(firstProfile.locator('.meta-item').first()).toContainText('뇌 레퍼런스 3개');
    await expect(firstProfile.locator('.meta-item').last()).toContainText('손 레퍼런스 2개');
  });
});
```

#### 구현 체크리스트
- [ ] GET /api/profiles endpoint 구현
- [ ] 페이지네이션 로직 구현
- [ ] 레퍼런스 카운트 집계 쿼리 최적화 (JOIN or Subquery)
- [ ] Unit tests 작성 및 통과
- [ ] Integration tests 작성 및 통과
- [ ] Frontend 프로필 목록 UI 구현
- [ ] 빈 상태 UI 구현
- [ ] Frontend API 연동
- [ ] E2E tests 작성 및 통과
- [ ] 성능 테스트 (1000개 프로필 기준)

---

### TASK-002-003: 프로필 상세 조회 (Read - Detail)
**Priority**: Medium
**Estimate**: 2 Story Points
**Dependencies**: TASK-002-002

#### 기능 요구사항
- 특정 프로필의 상세 정보를 조회할 수 있어야 함
- 프로필 소유자만 조회 가능 (권한 검증)
- 뇌/손 레퍼런스 목록도 함께 반환 (요약 정보)

#### API 명세

**Endpoint**: `GET /api/profiles/:id`

**Request Headers**:
```http
Authorization: Bearer {jwt_token}
```

**Response 200 OK**:
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "user_id": "123e4567-e89b-12d3-a456-426614174000",
    "name": "일상 계정",
    "description": "일상적인 글쓰기를 위한 프로필",
    "brain_references": [
      {
        "id": "ref-001",
        "title": "나의 관심사",
        "type": "text",
        "created_at": "2025-01-15T11:00:00Z"
      }
    ],
    "hand_references": [
      {
        "id": "ref-002",
        "title": "캐주얼한 말투",
        "type": "text",
        "created_at": "2025-01-15T11:30:00Z"
      }
    ],
    "created_at": "2025-01-15T10:30:00Z",
    "updated_at": "2025-01-15T10:30:00Z"
  }
}
```

**Response 404 Not Found**:
```json
{
  "success": false,
  "error": {
    "code": "PROFILE_NOT_FOUND",
    "message": "프로필을 찾을 수 없습니다",
    "details": {
      "profile_id": "550e8400-e29b-41d4-a716-446655440000"
    }
  }
}
```

**Response 403 Forbidden**:
```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "이 프로필에 접근할 권한이 없습니다"
  }
}
```

#### UI 플로우

- 프로필 목록에서 "이 프로필로 글쓰기" 버튼 클릭 시 상세 정보를 먼저 불러옴
- 프로필 편집 화면 진입 시 현재 데이터를 불러오기 위해 사용
- 레퍼런스 관리 화면에서 프로필 정보 표시용

#### TDD 테스트 케이스

**Backend Tests** (`tests/unit/profiles/get-profile.test.ts`):

```typescript
describe('GET /api/profiles/:id - 프로필 상세 조회', () => {
  describe('성공 케이스', () => {
    test('프로필 상세 정보를 조회할 수 있다', async () => {
      const profile = await createProfile(userId, { name: '일상 계정' });

      const response = await request(app)
        .get(`/api/profiles/${profile.id}`)
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data).toMatchObject({
        id: profile.id,
        name: '일상 계정',
        user_id: userId
      });
    });

    test('레퍼런스 목록이 포함된다', async () => {
      const profile = await createProfile(userId, { name: '테스트' });
      await addBrainReferences(profile.id, 2);
      await addHandReferences(profile.id, 1);

      const response = await request(app)
        .get(`/api/profiles/${profile.id}`)
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.body.data.brain_references).toHaveLength(2);
      expect(response.body.data.hand_references).toHaveLength(1);
    });
  });

  describe('실패 케이스', () => {
    test('존재하지 않는 프로필 ID면 404 에러를 반환한다', async () => {
      const fakeId = '550e8400-e29b-41d4-a716-446655440999';

      const response = await request(app)
        .get(`/api/profiles/${fakeId}`)
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe('PROFILE_NOT_FOUND');
    });

    test('다른 사용자의 프로필이면 403 에러를 반환한다', async () => {
      const profileA = await createProfile(userAId, { name: '사용자A 프로필' });

      const response = await request(app)
        .get(`/api/profiles/${profileA.id}`)
        .set('Authorization', `Bearer ${tokenUserB}`);

      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('FORBIDDEN');
    });

    test('유효하지 않은 UUID 형식이면 400 에러를 반환한다', async () => {
      const response = await request(app)
        .get('/api/profiles/invalid-uuid')
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(400);
    });
  });
});
```

#### 구현 체크리스트
- [ ] GET /api/profiles/:id endpoint 구현
- [ ] 권한 검증 미들웨어 구현
- [ ] 레퍼런스 데이터 JOIN 쿼리 최적화
- [ ] Unit tests 작성 및 통과
- [ ] Integration tests 작성 및 통과

---

### TASK-002-004: 프로필 수정 (Update)
**Priority**: Medium
**Estimate**: 4 Story Points
**Dependencies**: TASK-002-003

#### 기능 요구사항
- 프로필의 이름과 설명을 수정할 수 있어야 함
- 프로필 소유자만 수정 가능
- 수정 시 중복 이름 검증 (본인의 다른 프로필과 중복 불가)
- updated_at 자동 갱신

#### API 명세

**Endpoint**: `PATCH /api/profiles/:id`

**Request Headers**:
```http
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

**Request Body**:
```json
{
  "name": "일상용 계정",
  "description": "업데이트된 설명"
}
```

**Response 200 OK**:
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "user_id": "123e4567-e89b-12d3-a456-426614174000",
    "name": "일상용 계정",
    "description": "업데이트된 설명",
    "created_at": "2025-01-15T10:30:00Z",
    "updated_at": "2025-01-15T14:20:00Z"
  }
}
```

**Response 404 Not Found**:
```json
{
  "success": false,
  "error": {
    "code": "PROFILE_NOT_FOUND",
    "message": "프로필을 찾을 수 없습니다"
  }
}
```

**Response 409 Conflict**:
```json
{
  "success": false,
  "error": {
    "code": "DUPLICATE_PROFILE_NAME",
    "message": "이미 동일한 이름의 프로필이 존재합니다",
    "details": {
      "field": "name",
      "value": "일상용 계정"
    }
  }
}
```

#### UI 플로우

**프로필 편집 화면**:
```html
<div id="edit-profile" class="screen">
    <div class="screen-header">
        <button class="btn-back" onclick="showScreen('profile-list')">
            <i class="icon-back"></i> 뒤로
        </button>
        <h2>프로필 수정</h2>
    </div>

    <form id="edit-profile-form">
        <div class="form-group">
            <label for="edit-profile-name">프로필 이름 *</label>
            <input
                type="text"
                id="edit-profile-name"
                name="name"
                maxlength="100"
                required
            >
            <span class="char-count">0/100</span>
        </div>

        <div class="form-group">
            <label for="edit-profile-description">설명</label>
            <textarea
                id="edit-profile-description"
                name="description"
                rows="3"
            ></textarea>
        </div>

        <div class="button-group">
            <button type="button" class="btn-secondary" onclick="showScreen('profile-list')">
                취소
            </button>
            <button type="submit" class="btn-primary">
                저장
            </button>
        </div>
    </form>
</div>
```

**JavaScript 로직**:
```javascript
async function editProfile(event, profileId) {
    event.stopPropagation();

    try {
        // 1. 프로필 상세 정보 로드
        const response = await fetch(`/api/profiles/${profileId}`, {
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });

        const result = await response.json();
        const profile = result.data;

        // 2. 폼에 데이터 채우기
        document.getElementById('edit-profile-name').value = profile.name;
        document.getElementById('edit-profile-description').value = profile.description || '';

        // 3. 화면 전환
        showScreen('edit-profile');

        // 4. 폼 제출 핸들러
        document.getElementById('edit-profile-form').onsubmit = async (e) => {
            e.preventDefault();

            const formData = new FormData(e.target);
            const updateData = {
                name: formData.get('name'),
                description: formData.get('description')
            };

            const updateResponse = await fetch(`/api/profiles/${profileId}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${getToken()}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updateData)
            });

            const updateResult = await updateResponse.json();

            if (updateResult.success) {
                showSuccess('프로필이 수정되었습니다');
                showScreen('profile-list');
                loadProfiles(); // 목록 새로고침
            } else {
                showError(updateResult.error.message);
            }
        };

    } catch (error) {
        showError('프로필을 불러오는데 실패했습니다');
    }
}
```

#### TDD 테스트 케이스

**Backend Tests** (`tests/unit/profiles/update-profile.test.ts`):

```typescript
describe('PATCH /api/profiles/:id - 프로필 수정', () => {
  describe('성공 케이스', () => {
    test('프로필 이름을 수정할 수 있다', async () => {
      const profile = await createProfile(userId, { name: '원래 이름' });

      const response = await request(app)
        .patch(`/api/profiles/${profile.id}`)
        .set('Authorization', `Bearer ${validToken}`)
        .send({ name: '새로운 이름' });

      expect(response.status).toBe(200);
      expect(response.body.data.name).toBe('새로운 이름');
      expect(response.body.data.updated_at).not.toBe(profile.updated_at);
    });

    test('프로필 설명만 수정할 수 있다', async () => {
      const profile = await createProfile(userId, {
        name: '이름',
        description: '원래 설명'
      });

      const response = await request(app)
        .patch(`/api/profiles/${profile.id}`)
        .set('Authorization', `Bearer ${validToken}`)
        .send({ description: '새로운 설명' });

      expect(response.status).toBe(200);
      expect(response.body.data.name).toBe('이름'); // 이름은 그대로
      expect(response.body.data.description).toBe('새로운 설명');
    });

    test('설명을 null로 설정할 수 있다', async () => {
      const profile = await createProfile(userId, {
        name: '이름',
        description: '설명'
      });

      const response = await request(app)
        .patch(`/api/profiles/${profile.id}`)
        .set('Authorization', `Bearer ${validToken}`)
        .send({ description: null });

      expect(response.status).toBe(200);
      expect(response.body.data.description).toBeNull();
    });

    test('이름과 설명을 동시에 수정할 수 있다', async () => {
      const profile = await createProfile(userId, { name: '원래 이름' });

      const response = await request(app)
        .patch(`/api/profiles/${profile.id}`)
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          name: '새 이름',
          description: '새 설명'
        });

      expect(response.status).toBe(200);
      expect(response.body.data.name).toBe('새 이름');
      expect(response.body.data.description).toBe('새 설명');
    });
  });

  describe('실패 케이스 - 입력 검증', () => {
    test('빈 객체로 요청하면 400 에러를 반환한다', async () => {
      const profile = await createProfile(userId, { name: '이름' });

      const response = await request(app)
        .patch(`/api/profiles/${profile.id}`)
        .set('Authorization', `Bearer ${validToken}`)
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('INVALID_INPUT');
    });

    test('이름이 빈 문자열이면 400 에러를 반환한다', async () => {
      const profile = await createProfile(userId, { name: '이름' });

      const response = await request(app)
        .patch(`/api/profiles/${profile.id}`)
        .set('Authorization', `Bearer ${validToken}`)
        .send({ name: '   ' });

      expect(response.status).toBe(400);
    });

    test('이름이 100자를 초과하면 400 에러를 반환한다', async () => {
      const profile = await createProfile(userId, { name: '이름' });

      const response = await request(app)
        .patch(`/api/profiles/${profile.id}`)
        .set('Authorization', `Bearer ${validToken}`)
        .send({ name: 'a'.repeat(101) });

      expect(response.status).toBe(400);
    });
  });

  describe('실패 케이스 - 비즈니스 로직', () => {
    test('본인의 다른 프로필과 중복된 이름이면 409 에러를 반환한다', async () => {
      await createProfile(userId, { name: '기존 프로필' });
      const profile2 = await createProfile(userId, { name: '수정할 프로필' });

      const response = await request(app)
        .patch(`/api/profiles/${profile2.id}`)
        .set('Authorization', `Bearer ${validToken}`)
        .send({ name: '기존 프로필' });

      expect(response.status).toBe(409);
      expect(response.body.error.code).toBe('DUPLICATE_PROFILE_NAME');
    });

    test('같은 이름으로 수정하는 것은 허용된다', async () => {
      const profile = await createProfile(userId, { name: '원래 이름' });

      const response = await request(app)
        .patch(`/api/profiles/${profile.id}`)
        .set('Authorization', `Bearer ${validToken}`)
        .send({ name: '원래 이름', description: '설명 추가' });

      expect(response.status).toBe(200);
    });

    test('존재하지 않는 프로필이면 404 에러를 반환한다', async () => {
      const fakeId = '550e8400-e29b-41d4-a716-446655440999';

      const response = await request(app)
        .patch(`/api/profiles/${fakeId}`)
        .set('Authorization', `Bearer ${validToken}`)
        .send({ name: '새 이름' });

      expect(response.status).toBe(404);
    });

    test('다른 사용자의 프로필이면 403 에러를 반환한다', async () => {
      const profileA = await createProfile(userAId, { name: '사용자A 프로필' });

      const response = await request(app)
        .patch(`/api/profiles/${profileA.id}`)
        .set('Authorization', `Bearer ${tokenUserB}`)
        .send({ name: '새 이름' });

      expect(response.status).toBe(403);
    });
  });
});
```

**Frontend Tests** (`tests/e2e/profiles/update-profile.spec.ts`):

```typescript
describe('프로필 수정 E2E', () => {
  test('프로필을 성공적으로 수정할 수 있다', async ({ page }) => {
    await page.goto('/profiles');

    // 첫 번째 프로필의 편집 버튼 클릭
    await page.click('.profile-item:first-child .icon-edit');

    // 이름 수정
    await page.fill('#edit-profile-name', '수정된 이름');
    await page.fill('#edit-profile-description', '수정된 설명');

    // 저장
    await page.click('button[type="submit"]');

    // 성공 메시지 확인
    await expect(page.locator('.success-message')).toContainText('프로필이 수정되었습니다');

    // 목록 화면으로 돌아가고 변경사항 반영 확인
    await expect(page.locator('.profile-name').first()).toContainText('수정된 이름');
  });

  test('중복된 이름으로 수정하면 에러를 표시한다', async ({ page }) => {
    await page.goto('/profiles');

    // 두 번째 프로필을 첫 번째 프로필과 같은 이름으로 수정 시도
    await page.click('.profile-item:nth-child(2) .icon-edit');

    const firstProfileName = await page.locator('.profile-name').first().textContent();
    await page.fill('#edit-profile-name', firstProfileName);
    await page.click('button[type="submit"]');

    await expect(page.locator('.error-message')).toContainText('이미 동일한 이름의 프로필이 존재합니다');
  });
});
```

#### 구현 체크리스트
- [ ] PATCH /api/profiles/:id endpoint 구현
- [ ] Partial update 로직 구현 (PATCH 시맨틱)
- [ ] 중복 이름 검증 (자기 자신 제외)
- [ ] updated_at 자동 갱신
- [ ] Unit tests 작성 및 통과
- [ ] Integration tests 작성 및 통과
- [ ] Frontend 편집 폼 구현
- [ ] Frontend API 연동
- [ ] E2E tests 작성 및 통과

---

### TASK-002-005: 프로필 삭제 (Delete)
**Priority**: Medium
**Estimate**: 3 Story Points
**Dependencies**: TASK-002-002

#### 기능 요구사항
- 프로필을 삭제할 수 있어야 함
- 프로필 소유자만 삭제 가능
- 프로필 삭제 시 연관된 레퍼런스도 모두 삭제 (CASCADE)
- 삭제 전 확인 모달 표시 (UX)
- 마지막 프로필은 삭제 불가 (최소 1개 유지) - Optional

#### API 명세

**Endpoint**: `DELETE /api/profiles/:id`

**Request Headers**:
```http
Authorization: Bearer {jwt_token}
```

**Response 204 No Content**:
```
(응답 본문 없음)
```

**Response 404 Not Found**:
```json
{
  "success": false,
  "error": {
    "code": "PROFILE_NOT_FOUND",
    "message": "프로필을 찾을 수 없습니다"
  }
}
```

**Response 403 Forbidden**:
```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "이 프로필을 삭제할 권한이 없습니다"
  }
}
```

**Response 400 Bad Request** (마지막 프로필인 경우):
```json
{
  "success": false,
  "error": {
    "code": "CANNOT_DELETE_LAST_PROFILE",
    "message": "마지막 프로필은 삭제할 수 없습니다. 최소 1개의 프로필이 필요합니다"
  }
}
```

#### UI 플로우

**삭제 확인 모달**:
```html
<div id="delete-confirm-modal" class="modal" style="display: none;">
    <div class="modal-overlay" onclick="closeModal('delete-confirm-modal')"></div>
    <div class="modal-content">
        <div class="modal-header">
            <h3>프로필 삭제</h3>
            <button class="btn-close" onclick="closeModal('delete-confirm-modal')">
                <i class="icon-close"></i>
            </button>
        </div>

        <div class="modal-body">
            <div class="warning-box">
                <i class="icon-warning"></i>
                <p>정말로 "<span id="delete-profile-name"></span>" 프로필을 삭제하시겠습니까?</p>
            </div>
            <ul class="warning-list">
                <li>이 작업은 되돌릴 수 없습니다</li>
                <li>프로필에 연결된 모든 레퍼런스(뇌/손)가 함께 삭제됩니다</li>
                <li>삭제된 데이터는 복구할 수 없습니다</li>
            </ul>
        </div>

        <div class="modal-footer">
            <button class="btn-secondary" onclick="closeModal('delete-confirm-modal')">
                취소
            </button>
            <button class="btn-danger" id="confirm-delete-btn">
                삭제
            </button>
        </div>
    </div>
</div>
```

**JavaScript 로직**:
```javascript
let profileToDelete = null;

async function deleteProfile(event, profileId) {
    event.stopPropagation();

    try {
        // 1. 프로필 정보 조회 (이름 표시용)
        const response = await fetch(`/api/profiles/${profileId}`, {
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });

        const result = await response.json();
        const profile = result.data;

        // 2. 모달에 프로필 이름 표시
        document.getElementById('delete-profile-name').textContent = profile.name;
        profileToDelete = profileId;

        // 3. 모달 열기
        openModal('delete-confirm-modal');

        // 4. 확인 버튼 핸들러
        document.getElementById('confirm-delete-btn').onclick = async () => {
            await confirmDeleteProfile();
        };

    } catch (error) {
        showError('프로필 정보를 불러오는데 실패했습니다');
    }
}

async function confirmDeleteProfile() {
    try {
        const response = await fetch(`/api/profiles/${profileToDelete}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });

        if (response.status === 204) {
            closeModal('delete-confirm-modal');
            showSuccess('프로필이 삭제되었습니다');
            loadProfiles(); // 목록 새로고침
        } else {
            const result = await response.json();
            showError(result.error.message);
        }

    } catch (error) {
        showError('프로필 삭제에 실패했습니다');
    } finally {
        profileToDelete = null;
    }
}
```

#### TDD 테스트 케이스

**Backend Tests** (`tests/unit/profiles/delete-profile.test.ts`):

```typescript
describe('DELETE /api/profiles/:id - 프로필 삭제', () => {
  describe('성공 케이스', () => {
    test('프로필을 삭제할 수 있다', async () => {
      const profile = await createProfile(userId, { name: '삭제할 프로필' });

      const response = await request(app)
        .delete(`/api/profiles/${profile.id}`)
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(204);

      // 삭제 확인
      const getResponse = await request(app)
        .get(`/api/profiles/${profile.id}`)
        .set('Authorization', `Bearer ${validToken}`);

      expect(getResponse.status).toBe(404);
    });

    test('프로필 삭제 시 연관된 레퍼런스도 함께 삭제된다', async () => {
      const profile = await createProfile(userId, { name: '프로필' });
      const brainRef = await addBrainReference(profile.id, { title: '뇌 레퍼런스' });
      const handRef = await addHandReference(profile.id, { title: '손 레퍼런스' });

      await request(app)
        .delete(`/api/profiles/${profile.id}`)
        .set('Authorization', `Bearer ${validToken}`);

      // 레퍼런스도 삭제되었는지 확인
      const brainRefExists = await checkReferenceExists(brainRef.id);
      const handRefExists = await checkReferenceExists(handRef.id);

      expect(brainRefExists).toBe(false);
      expect(handRefExists).toBe(false);
    });
  });

  describe('실패 케이스 - 비즈니스 로직', () => {
    test('마지막 프로필은 삭제할 수 없다', async () => {
      // 프로필이 1개만 있는 상태
      const profile = await createProfile(userId, { name: '유일한 프로필' });

      const response = await request(app)
        .delete(`/api/profiles/${profile.id}`)
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('CANNOT_DELETE_LAST_PROFILE');

      // 프로필이 여전히 존재하는지 확인
      const getResponse = await request(app)
        .get(`/api/profiles/${profile.id}`)
        .set('Authorization', `Bearer ${validToken}`);

      expect(getResponse.status).toBe(200);
    });

    test('프로필이 2개 이상이면 삭제 가능하다', async () => {
      await createProfile(userId, { name: '프로필 1' });
      const profile2 = await createProfile(userId, { name: '프로필 2' });

      const response = await request(app)
        .delete(`/api/profiles/${profile2.id}`)
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(204);
    });

    test('존재하지 않는 프로필이면 404 에러를 반환한다', async () => {
      const fakeId = '550e8400-e29b-41d4-a716-446655440999';

      const response = await request(app)
        .delete(`/api/profiles/${fakeId}`)
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(404);
    });

    test('다른 사용자의 프로필이면 403 에러를 반환한다', async () => {
      const profileA = await createProfile(userAId, { name: '사용자A 프로필' });

      const response = await request(app)
        .delete(`/api/profiles/${profileA.id}`)
        .set('Authorization', `Bearer ${tokenUserB}`);

      expect(response.status).toBe(403);
    });
  });

  describe('트랜잭션 무결성', () => {
    test('삭제 실패 시 롤백되어야 한다', async () => {
      const profile = await createProfile(userId, { name: '프로필' });
      await addBrainReferences(profile.id, 5);

      // 강제로 에러 발생 시킴 (예: 외래 키 제약 위반 시뮬레이션)
      jest.spyOn(db, 'transaction').mockRejectedValueOnce(new Error('DB Error'));

      const response = await request(app)
        .delete(`/api/profiles/${profile.id}`)
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(500);

      // 프로필과 레퍼런스가 여전히 존재하는지 확인
      const getResponse = await request(app)
        .get(`/api/profiles/${profile.id}`)
        .set('Authorization', `Bearer ${validToken}`);

      expect(getResponse.status).toBe(200);
      expect(getResponse.body.data.brain_references).toHaveLength(5);
    });
  });
});
```

**Frontend Tests** (`tests/e2e/profiles/delete-profile.spec.ts`):

```typescript
describe('프로필 삭제 E2E', () => {
  test('삭제 확인 모달이 표시된다', async ({ page }) => {
    await page.goto('/profiles');

    await page.click('.profile-item:first-child .icon-delete');

    await expect(page.locator('#delete-confirm-modal')).toBeVisible();
    await expect(page.locator('#delete-profile-name')).toContainText('일상 계정');
  });

  test('프로필을 성공적으로 삭제할 수 있다', async ({ page }) => {
    await page.goto('/profiles');

    const initialCount = await page.locator('.profile-item').count();

    await page.click('.profile-item:first-child .icon-delete');
    await page.click('#confirm-delete-btn');

    await expect(page.locator('.success-message')).toContainText('프로필이 삭제되었습니다');

    const newCount = await page.locator('.profile-item').count();
    expect(newCount).toBe(initialCount - 1);
  });

  test('마지막 프로필은 삭제할 수 없다', async ({ page }) => {
    // 프로필 1개만 남은 상태
    await loginAsUserWithOneProfile(page);
    await page.goto('/profiles');

    await page.click('.profile-item .icon-delete');
    await page.click('#confirm-delete-btn');

    await expect(page.locator('.error-message')).toContainText('마지막 프로필은 삭제할 수 없습니다');
  });

  test('취소 버튼을 클릭하면 모달이 닫힌다', async ({ page }) => {
    await page.goto('/profiles');

    await page.click('.profile-item:first-child .icon-delete');
    await page.click('.btn-secondary:has-text("취소")');

    await expect(page.locator('#delete-confirm-modal')).not.toBeVisible();

    // 프로필이 삭제되지 않았는지 확인
    const count = await page.locator('.profile-item').count();
    expect(count).toBeGreaterThan(0);
  });
});
```

#### 구현 체크리스트
- [ ] DELETE /api/profiles/:id endpoint 구현
- [ ] CASCADE 삭제 로직 구현 (트랜잭션)
- [ ] 마지막 프로필 삭제 방지 로직 구현
- [ ] Unit tests 작성 및 통과
- [ ] Integration tests 작성 및 통과
- [ ] Frontend 삭제 확인 모달 구현
- [ ] Frontend API 연동
- [ ] E2E tests 작성 및 통과
- [ ] 에러 복구 시나리오 테스트

---

## 비기능적 요구사항

### 성능
- 프로필 목록 조회: 1000개 기준 < 200ms
- 프로필 생성/수정/삭제: < 100ms
- 데이터베이스 인덱스 최적화 (user_id, created_at)

### 보안
- 모든 API는 JWT 인증 필수
- 프로필 소유자 검증 (Authorization)
- SQL Injection 방지 (Prepared Statements)
- XSS 방지 (입력 sanitization)

### 안정성
- 트랜잭션 보장 (삭제 시 CASCADE)
- 에러 핸들링 및 롤백
- 중복 요청 방지 (Idempotency)

### 사용성
- 명확한 에러 메시지
- 로딩 상태 표시
- 확인 모달 (삭제 등 위험한 작업)

---

## API 엔드포인트 요약

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/profiles | 프로필 생성 | Required |
| GET | /api/profiles | 프로필 목록 조회 | Required |
| GET | /api/profiles/:id | 프로필 상세 조회 | Required |
| PATCH | /api/profiles/:id | 프로필 수정 | Required |
| DELETE | /api/profiles/:id | 프로필 삭제 | Required |

---

## 데이터베이스 마이그레이션

```sql
-- Migration: 001_create_profiles_table.sql

BEGIN;

CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT uq_user_profile_name
        UNIQUE (user_id, name)
);

-- 인덱스
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_created_at ON profiles(created_at DESC);

-- updated_at 자동 갱신 트리거
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

COMMIT;
```

---

## 프론트엔드 컴포넌트 구조

```
src/
├── components/
│   ├── profiles/
│   │   ├── ProfileList.tsx
│   │   ├── ProfileCard.tsx
│   │   ├── ProfileForm.tsx (생성/수정 공용)
│   │   ├── DeleteProfileModal.tsx
│   │   └── EmptyProfileState.tsx
│   └── common/
│       ├── Modal.tsx
│       ├── Button.tsx
│       └── Form.tsx
├── services/
│   └── profileService.ts (API 호출)
├── hooks/
│   ├── useProfiles.ts
│   └── useProfile.ts
└── types/
    └── profile.ts
```

---

## 테스트 커버리지 목표

- Unit Tests: 90% 이상
- Integration Tests: 80% 이상
- E2E Tests: 주요 플로우 100%

---

## 의존성 및 연계 EPIC

### EPIC-001: 인증 시스템
- JWT 토큰 발급 및 검증
- users 테이블 외래 키 참조

### EPIC-003: 레퍼런스 관리
- 프로필별 뇌/손 레퍼런스 연결
- 프로필 삭제 시 레퍼런스 CASCADE 삭제

### EPIC-004: 글쓰기 기능
- 선택한 프로필의 레퍼런스를 사용하여 글 생성

---

## 완료 기준 (Definition of Done)

- [ ] 모든 CRUD API 엔드포인트 구현 완료
- [ ] 데이터베이스 마이그레이션 작성 및 적용
- [ ] Unit Tests 90% 이상 커버리지
- [ ] Integration Tests 작성 및 통과
- [ ] E2E Tests 작성 및 통과
- [ ] API 문서 작성 (Swagger/OpenAPI)
- [ ] Frontend UI 구현 및 API 연동
- [ ] 코드 리뷰 완료
- [ ] QA 테스트 통과
- [ ] Production 배포 준비 완료

---

## 추정 및 일정

| Task | Story Points | 예상 소요일 |
|------|--------------|-------------|
| TASK-002-001 (Create) | 5 | 2일 |
| TASK-002-002 (List) | 3 | 1.5일 |
| TASK-002-003 (Detail) | 2 | 1일 |
| TASK-002-004 (Update) | 4 | 1.5일 |
| TASK-002-005 (Delete) | 3 | 1.5일 |
| **Total** | **17** | **7.5일** |

---

## 참고 자료

- RESTful API 설계 가이드
- PostgreSQL CASCADE 삭제 문서
- JWT 인증 Best Practices
- React Hook Form 문서
- Playwright E2E Testing 가이드

---

**작성일**: 2025-01-15
**작성자**: Dev Team
**버전**: 1.0
