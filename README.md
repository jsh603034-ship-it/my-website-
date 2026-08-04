# Roomly GitHub + Vercel

사진과 실제 치수를 이용하는 2D/3D 가구 배치 MVP입니다.

## 실행
```bash
npm install
npm run dev
```

## GitHub 업로드
```bash
git init
git add .
git commit -m "Initial Roomly MVP"
git branch -M main
git remote add origin https://github.com/jsh603034-ship-it/roomly.git
git push -u origin main
```

이후 Vercel에서 **Add New > Project > Import Git Repository**로 저장소를 연결합니다.

## 구현 범위
- 방 가로/깊이/높이
- 창문 위치/너비/높이/창턱 높이
- 2D 드래그 및 충돌 표시
- React Three Fiber 기반 실제 높이 3D
- 사진 업로드 후 가구 정면 텍스처 적용
- 브라우저 localStorage 저장

## 중요
현재 사진 기능은 사진 한 장을 정면 텍스처로 적용하는 안정적인 MVP입니다. 보이지 않는 면까지 생성하는 진짜 Image-to-3D는 별도 GPU/API가 필요하며, 생성 결과를 GLB로 받아 `<Model>` 컴포넌트로 로드하는 방식으로 확장하세요. 업로드 사진은 브라우저 localStorage에 저장되므로 큰 이미지나 다중 프로젝트에는 Supabase Storage 또는 Vercel Blob을 연결하세요.
