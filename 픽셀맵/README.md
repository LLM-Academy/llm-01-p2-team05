# 픽셀맵 — 소원길 게임 맵 61장 한곳에 모음

명당 61곳의 픽셀 게임 맵, 조사 카드, 그림 규칙을 한 폴더에 모았어요. (2026-12-16)

## 어디에 뭐가 있나
| 무엇 | 위치 |
|---|---|
| 맵 그림 61장 (게임에 쓰는 것, 1920×2400 webp) | `사이트/game/img/map_키.webp` |
| 게임 (맵마다 걷기·윤범이 대화·여신 기도) | `사이트/game/index.html?map=키` |
| 맵 목록 (기계가 읽는 표: id·이름·기운·키·그림·카드) | `픽셀맵/맵_목록.json` |
| 한눈에 보기 | `픽셀맵/00_전체보기.jpg` |
| 맵마다 점수·흠 | `픽셀맵/목록.md` |
| 장소 조사 카드 61장 (실사 조사, 출처, 프롬프트 전문) | `픽셀맵/장소조사/` |
| 그림 규칙·견본·점수 재는 도구 | `픽셀맵/스타일가이드/` |
| 윤·범이가 말해 주는 장소 이야기 | `사이트/game/장소_이야기.js`, `사이트/netlify/functions/place_facts.json` |
| 범이 장소 이야기 API (`/api/place-talk`) | `사이트/netlify/functions/place_talk.mjs` |

- 그림은 힉스필드로 만들었어요. 세로 한 장 4:5, 2k(1792×2240)로 만든 뒤 1920×2400으로 키웠어요.
- 픽셀 점수는 `스타일가이드/도구/그림체_재기.py`의 '점 경계' 값이에요. 0.06 이상이면 통과예요.
- 장소 실사 사진은 웹에서 가져온 것이라 저작권 때문에 올리지 않았어요. 카드에 출처 주소만 있어요.
- 46장은 12/15에 한꺼번에 만들었고, 노루벌·온달산성·초정행궁 말고는 아직 사람이 검수하지 않았어요.

## 게임 대화 (2026-12-16)
- 맵에 들어가면 윤 도령과 범이가 먼저 인사해요.
- 윤·범이 앞에서 Space를 누르면 윤 도령이 "이 장소에 대해 더 알고 싶은가?"라고 물어요. 응/아니는 마우스나 ↑↓로 골라요.
- '응'을 고르면 범이가 그 장소 이야기를 1~2줄로 해 줘요.
  - 사이트에서는 `/api/place-talk`(Claude, 웹 검색)를 써요.
  - 서버가 없거나 실패하면 `장소_이야기.js`에 준비해 둔 이야기를 써요.
- 맵마다 3번까지 물을 수 있어요. 4번째부터는 범이가 "이제 그만 물어봐~!"라고 해요(하루 지나면 다시 돼요).

## 맵 목록 (61곳)
| id | 장소 | 기운 | 게임 키 | 픽셀 점수·흠 | 그림 | 카드 |
|---|---|---|---|---|---|---|
| 0 | 보문산 | 土 | `bomunsan` | 확정(앞서 넣은 맵) | [그림](../사이트/game/img/map_bomunsan.webp) | [카드](장소조사/0_대전_보문산.md) |
| 1 | 식장산 | 火 | `sikjangsan` | 확정(앞서 넣은 맵) | [그림](../사이트/game/img/map_sikjangsan.webp) | [카드](장소조사/1_대전_식장산.md) |
| 2 | 계족산 황톳길 | 土 | `gyejoksan` | 확정(앞서 넣은 맵) | [그림](../사이트/game/img/map_gyejoksan.webp) | [카드](장소조사/2_대전_계족산황톳길.md) |
| 3 | 유성온천 | 火 | `yuseong` | 0.058 미달 | [그림](../사이트/game/img/map_yuseong.webp) | [카드](장소조사/3_대전_유성온천.md) |
| 4 | 괴곡동 느티나무 | 木 | `goegok` | 확정(앞서 넣은 맵) | [그림](../사이트/game/img/map_goegok.webp) | [카드](장소조사/4_대전_괴곡동느티나무.md) |
| 5 | 만인산 태조대왕태실 | 土 | `taesil` | 확정(앞서 넣은 맵) | [그림](../사이트/game/img/map_taesil.webp) | [카드](장소조사/5_대전_만인산태조대왕태실.md) |
| 6 | 우암사적공원 | 水 | `uam` | 확정(앞서 넣은 맵) | [그림](../사이트/game/img/map_uam.webp) | [카드](장소조사/6_대전_우암사적공원.md) |
| 7 | 동춘당 | 木 | `dongchun` | 확정(앞서 넣은 맵) | [그림](../사이트/game/img/map_dongchun.webp) | [카드](장소조사/7_대전_동춘당.md) |
| 8 | 구봉산 신선바위 | 木 | `sinseon` | 확정(앞서 넣은 맵) | [그림](../사이트/game/img/map_sinseon.webp) | [카드](장소조사/8_대전_구봉산신선바위.md) |
| 9 | 금병산 | 水 | `geumbyeong` | 0.104 | [그림](../사이트/game/img/map_geumbyeong.webp) | [카드](장소조사/9_대전_금병산.md) |
| 10 | 노루벌 | 木 | `norubeol` | 0.127 | [그림](../사이트/game/img/map_norubeol.webp) | [카드](장소조사/10_대전_노루벌.md) |
| 11 | 뿌리공원 | 木 | `ppuri` | 0.079 | [그림](../사이트/game/img/map_ppuri.webp) | [카드](장소조사/11_대전_뿌리공원.md) |
| 12 | 전월산 용샘 | 水 | `yongsaem` | 확정(앞서 넣은 맵) | [그림](../사이트/game/img/map_yongsaem.webp) | [카드](장소조사/12_세종_전월산용샘.md) |
| 13 | 비암사 | 金 | `biamsa` | 0.127 | [그림](../사이트/game/img/map_biamsa.webp) | [카드](장소조사/13_세종_비암사.md) |
| 14 | 봉산동 향나무 | 木 | `hyangnamu` | 확정(앞서 넣은 맵) | [그림](../사이트/game/img/map_hyangnamu.webp) | [카드](장소조사/14_세종_봉산동향나무.md) |
| 15 | 임난수 은행나무 | 木 | `imnansu` | 확정(앞서 넣은 맵) | [그림](../사이트/game/img/map_imnansu.webp) | [카드](장소조사/15_세종_임난수은행나무.md) |
| 16 | 운주산성 | 土 | `unju` | 0.081 | [그림](../사이트/game/img/map_unju.webp) | [카드](장소조사/16_세종_운주산성.md) |
| 17 | 전의초수 | 水 | `jeonui` | 0.053 미달 | [그림](../사이트/game/img/map_jeonui.webp) | [카드](장소조사/17_세종_전의초수.md) |
| 18 | 보석사 은행나무 | 木 | `boseoksa` | 확정(앞서 넣은 맵) | [그림](../사이트/game/img/map_boseoksa.webp) | [카드](장소조사/18_금산_보석사은행나무.md) |
| 19 | 광덕사 호두나무 | 木 | `gwangdeoksa` | 0.107 | [그림](../사이트/game/img/map_gwangdeoksa.webp) | [카드](장소조사/19_천안_광덕사호두나무.md) |
| 20 | 용궁리 백송 | 木 | `baeksong` | 0.077 | [그림](../사이트/game/img/map_baeksong.webp) | [카드](장소조사/20_예산_용궁리백송.md) |
| 21 | 꽃지 할미할아비바위 | 火 | `kkotji` | 0.077 | [그림](../사이트/game/img/map_kkotji.webp) | [카드](장소조사/21_태안_꽃지할미할아비바위.md) |
| 22 | 서산 마애삼존불 | 金 | `maae` | 0.114 | [그림](../사이트/game/img/map_maae.webp) | [카드](장소조사/22_서산_서산마애삼존불.md) |
| 23 | 남연군묘 | 土 | `namyeongun` | 0.087 | [그림](../사이트/game/img/map_namyeongun.webp) | [카드](장소조사/23_예산_남연군묘.md) |
| 24 | 궁남지 | 水 | `gungnamji` | 0.098 | [그림](../사이트/game/img/map_gungnamji.webp) | [카드](장소조사/24_부여_궁남지.md) |
| 25 | 면천 은행나무 | 木 | `ginkgo` | 확정(앞서 넣은 맵) | [그림](../사이트/game/img/map_ginkgo.webp) | [카드](장소조사/25_당진_면천_은행나무.md) |
| 26 | 관촉사 은진미륵 | 金 | `gwanchoksa` | 0.118 | [그림](../사이트/game/img/map_gwanchoksa.webp) | [카드](장소조사/26_논산_관촉사은진미륵.md) |
| 27 | 수덕사 | 金 | `sudeoksa` | 0.098 | [그림](../사이트/game/img/map_sudeoksa.webp) | [카드](장소조사/27_예산_수덕사.md) |
| 28 | 갑사 공우탑 | 金 | `gongutap` | 0.078 | [그림](../사이트/game/img/map_gongutap.webp) | [카드](장소조사/28_공주_갑사공우탑.md) |
| 29 | 간월암 | 金 | `ganwolam` | 0.070 | [그림](../사이트/game/img/map_ganwolam.webp) | [카드](장소조사/29_서산_간월암.md) |
| 30 | 옥병계 | 水 | `okbyeonggye` | 0.069 | [그림](../사이트/game/img/map_okbyeonggye.webp) | [카드](장소조사/30_예산_옥병계.md) |
| 31 | 괴목정 | 木 | `goemokjeong` | 0.085 | [그림](../사이트/game/img/map_goemokjeong.webp) | [카드](장소조사/31_계룡_괴목정.md) |
| 32 | 용문폭포 | 水 | `yongmun` | 0.088 | [그림](../사이트/game/img/map_yongmun.webp) | [카드](장소조사/32_공주_용문폭포.md) |
| 33 | 오서산 | 土 | `oseosan` | 0.137 | [그림](../사이트/game/img/map_oseosan.webp) | [카드](장소조사/33_보령_오서산.md) |
| 34 | 명재고택 | 木 | `myeongjae` | 0.132 | [그림](../사이트/game/img/map_myeongjae.webp) | [카드](장소조사/34_논산_명재고택.md) |
| 35 | 맹씨행단 | 木 | `maengssi` | 0.108 | [그림](../사이트/game/img/map_maengssi.webp) | [카드](장소조사/35_아산_맹씨행단.md) |
| 36 | 온양온천 영괴대 | 火 | `onyang` | 0.067 | [그림](../사이트/game/img/map_onyang.webp) | [카드](장소조사/36_아산_온양온천영괴대.md) |
| 37 | 덕산온천 | 火 | `deoksan` | 0.063 | [그림](../사이트/game/img/map_deoksan.webp) | [카드](장소조사/37_예산_덕산온천.md) |
| 38 | 개삼터 | 土 | `gaesamteo` | 0.065 | [그림](../사이트/game/img/map_gaesamteo.webp) | [카드](장소조사/38_금산_개삼터.md) |
| 39 | 강경 | 金 | `ganggyeong` | 0.088 | [그림](../사이트/game/img/map_ganggyeong.webp) | [카드](장소조사/39_논산_강경.md) |
| 40 | 미암사 쌀바위 | 金 | `ssalbawi` | 0.070 | [그림](../사이트/game/img/map_ssalbawi.webp) | [카드](장소조사/40_부여_미암사쌀바위.md) |
| 41 | 영국사 은행나무 | 木 | `yeongguksa` | 확정(앞서 넣은 맵) | [그림](../사이트/game/img/map_yeongguksa.webp) | [카드](장소조사/41_영동_영국사은행나무.md) |
| 42 | 정이품송 | 木 | `jeongipum` | 0.072 | [그림](../사이트/game/img/map_jeongipum.webp) | [카드](장소조사/42_보은_정이품송.md) |
| 43 | 도담삼봉 | 水 | `dodam` | 0.069 | [그림](../사이트/game/img/map_dodam.webp) | [카드](장소조사/43_단양_도담삼봉.md) |
| 44 | 탄금대 | 金 | `tangeumdae` | 확정(앞서 넣은 맵) | [그림](../사이트/game/img/map_tangeumdae.webp) | [카드](장소조사/44_충주_탄금대.md) |
| 45 | 의림지 | 水 | `uirimji` | 0.078 | [그림](../사이트/game/img/map_uirimji.webp) | [카드](장소조사/45_제천_의림지.md) |
| 46 | 농다리 | 金 | `nongdari` | 0.097 | [그림](../사이트/game/img/map_nongdari.webp) | [카드](장소조사/46_진천_농다리.md) |
| 47 | 용두사지 철당간 | 金 | `cheoldanggan` | 0.071 | [그림](../사이트/game/img/map_cheoldanggan.webp) | [카드](장소조사/47_청주_용두사지철당간.md) |
| 48 | 박달재 | 木 | `bakdaljae` | 0.059 미달 | [그림](../사이트/game/img/map_bakdaljae.webp) | [카드](장소조사/48_제천_박달재.md) |
| 49 | 온달산성 | 金 | `ondal` | 0.114 | [그림](../사이트/game/img/map_ondal.webp) | [카드](장소조사/49_단양_온달산성.md) |
| 50 | 사인암 | 金 | `sainam` | 0.122 | [그림](../사이트/game/img/map_sainam.webp) | [카드](장소조사/50_단양_사인암.md) |
| 51 | 화양구곡 | 水 | `hwayang` | 0.086 | [그림](../사이트/game/img/map_hwayang.webp) | [카드](장소조사/51_괴산_화양구곡.md) |
| 52 | 중앙탑 | 土 | `jungangtap` | 0.045 미달 | [그림](../사이트/game/img/map_jungangtap.webp) | [카드](장소조사/52_충주_중앙탑.md) |
| 53 | 월류봉 | 水 | `wollyubong` | 0.117 | [그림](../사이트/game/img/map_wollyubong.webp) | [카드](장소조사/53_영동_월류봉.md) |
| 54 | 초정행궁 | 水 | `chojeong` | 0.066 | [그림](../사이트/game/img/map_chojeong.webp) | [카드](장소조사/54_청주_초정행궁.md) |
| 55 | 수안보온천 | 火 | `suanbo` | 0.093 | [그림](../사이트/game/img/map_suanbo.webp) | [카드](장소조사/55_충주_수안보온천.md) |
| 56 | 왜목마을 | 火 | `waemok` | 0.056 미달 | [그림](../사이트/game/img/map_waemok.webp) | [카드](장소조사/56_당진_왜목마을.md) |
| 57 | 무창포 바닷길 | 水 | `muchangpo` | 0.056 미달 | [그림](../사이트/game/img/map_muchangpo.webp) | [카드](장소조사/57_보령_무창포바닷길.md) |
| 58 | 연풍새재 | 土 | `yeonpung` | 0.068 | [그림](../사이트/game/img/map_yeonpung.webp) | [카드](장소조사/58_괴산_연풍새재.md) |
| 59 | 도미부인 정절사 | 土 | `domi` | 0.085 | [그림](../사이트/game/img/map_domi.webp) | [카드](장소조사/59_보령_도미부인정절사.md) |
| 60 | 상소동 돌탑 | 金 | `sangsodong` | 0.109 | [그림](../사이트/game/img/map_sangsodong.webp) | [카드](장소조사/60_대전_상소동돌탑.md) |
