# 오리섬 · 마이크로덕 돌봄 교실

[화면 속 오리와 첫인사 나누기](https://futurereadycampus.github.io/course-microduck/)

마이크로덕은 오리를 닮은 작은 로봇입니다. 집에 도착하기 전부터 컴퓨터나 휴대전화에서 걸음마를 함께 살펴보세요. 따로 설치할 것은 없습니다.

1. 화면 아래 노란 **오리와 첫 만남**을 누르세요.
2. 글씨가 작으면 위쪽 **글자 키우기**를 누르세요.
3. 한 쪽씩 넘기며 오리가 어디에서 넘어졌는지 살펴보세요. 답을 다시 골라도 괜찮습니다.
4. **돌봄 일지**에서 모은 도장과 메모를 보세요. 낯선 말도 다시 찾아볼 수 있습니다.

글자 크기, 메모와 도장은 지금 사용하는 기기의 브라우저에만 저장됩니다. 사이트 데이터를 지우면 기록도 사라집니다.

## 산책과 이야기

화살표로 걷거나 휴대전화 왼쪽 아래 동그라미를 미세요. 지도에서 장소를 골라도 됩니다. 직접 걷지 않아도 여덟 이야기를 모두 볼 수 있습니다.

첫걸음부터 미끄러운 바닥, 균형 잡기, 칭찬하는 방법, 반복 연습, 어제와 오늘의 비교, 여러 길에서 연습하기, 실물 맞이까지 차례로 다룹니다.

섬과 이야기의 삽화는 코드로 그린 예시입니다. 4장에서는 두 가지 걸음의 점수를 직접 비교합니다. 이 책이 실물 로봇을 움직이거나 훈련하지는 않습니다. 실제 로봇 학습 도구를 써 보려면 6장과 7장 두 번째 쪽의 **조금 더 알아보기**를 펼치세요.

## 개발


Node.js, npm, Python 3, Chrome과 WebGL2가 필요합니다.

```sh
npm ci
npm run build
python3 -m http.server 8145 --bind 127.0.0.1 -d docs
# 다른 터미널에서
npm test
```

GitHub Pages는 main의 docs를 배포합니다. JS 수정 후 번들을 다시 빌드하세요. 생성된 번들과 Three.js 라이선스를 함께 포함합니다.

## 참고

[Pollen Robotics Microduck](https://github.com/pollen-robotics/microduck) · [공식 학습 환경](https://github.com/pollen-robotics/microduck_rl) · [커뮤니티 Microduck Lab](https://github.com/jonathanhawkins/microduck-lab) · [MuJoCo](https://mujoco.readthedocs.io/) · [PPO](https://spinningup.openai.com/en/latest/algorithms/ppo.html)

독립적인 학습 프로젝트입니다. 캐릭터는 학습용으로 디자인했으며 실제 로봇의 치수나 관절 구조를 재현하지 않습니다.
