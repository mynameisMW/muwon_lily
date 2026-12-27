# 무원 · 영현 모바일 청첩장

2027년 5월 15일 토요일 오후 2시 · 오륜교회 오륜비전센터 1층 그레이스 홀

공개 주소: https://mynameismw.github.io/muwon_lily/

## 구성

종이 청첩장의 크림·살구색, 꽃 테두리와 검은 선화, 리본, 십자가를 활용한 모바일 청첩장입니다. 우측 구분 띠는 사용하지 않고 이름·혼주·사진·본문을 모바일에 맞게 구성했습니다.

- 첫 화면 순차 등장, 스크롤 등장, 사진 프레임 펼침, 읽기 진행 표시
- 화면 크기와 기기의 모션 줄이기 설정에 따른 표시
- 초대 문구, 혼주와 대표 사진, 예식일·달력, 한국시간 D-day
- 요한복음15:12 한글 개역한글·영어KJV 전문
- 교회 약도, 네이버지도·카카오맵, 지하철·버스·주차 안내
- 사진 확대·이동·스와이프·키보드, 링크 복사와 기기 기본 공유

갤러리의10장은 추후 교체할 임시 웨딩 사진입니다. 사진은 지연 로딩하며 최종 선정 후 웹용 용량 조정이 필요합니다. images/gallery-01.jpg부터 gallery-10.jpg까지 같은 이름으로 교체하면 레이아웃과 확대 기능을 유지합니다.

## 로컬 확인

정적 HTML/CSS/JS로 구성되어 있습니다. 프로젝트 폴더에서 node preview.cjs를 실행한 뒤 http://127.0.0.1:8787 에서 확인합니다.

## 안내 자료

- 교통 안내: https://oryun.org/guide/?menu=17
- 비전센터·그레이스홀: https://oryun.org/guide/?menu=11
- 개역한글 요한복음15장: https://www.bskorea.or.kr/bible/korbibReadpage.php?book=jhn&chap=15&version=HAN
- 영어KJV: https://www.biblegateway.com/passage/?search=John+15%3A12&version=KJV

올림픽공원역은 종이 약도의4번 출구·약14분을 기준으로 안내합니다. 교회 일반 홈페이지의3번 출구 안내와 차이가 있어 지도앱에서 현재 경로를 확인하도록 표시했습니다. 주차 무료시간과 전용 입구는 확정하지 않았습니다.

## 자산과 출처

종이 청첩장 도안과 사진은 당사자가 제공한 자료입니다. print-reference.png의 장식·약도 일부를 SVG viewBox로 표시하며 대표 사진과 본문은 별도로 배치합니다. 실제 음원·음악 자동재생·추적 스크립트는 포함하지 않습니다.

기존 기반 코드: https://github.com/revfactory/wedding-letter (MIT). 기존 LICENSE를 보존합니다.
