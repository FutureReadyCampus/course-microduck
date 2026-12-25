# Duck Island 🏝️

[섬에서 Physical AI 공부하기](https://futurereadycampus.github.io/course-microduck/)

보라카이의 해변을 모티브로 만든 한국어 입문 교재입니다. 로봇 오리와 함께 8개 장소에서 관찰과 행동, 접촉, 보상, PPO, Apple Silicon과 CUDA 실습, Sim2Real을 차례로 살펴봅니다.

- **WASD / 방향키** 이동, **Shift** 달리기, **드래그** 시점, **E** 미션, **M** 지도, **J** 일지, **Esc** 닫기
- 터치 기기에서는 왼쪽 조이스틱과 미션 표지를 사용하세요. 스피커 버튼으로 파도와 효과음을 켭니다.
- 일지에서 원하는 장을 바로 읽을 수 있습니다. 배지와 메모는 현재 브라우저의 localStorage에만 저장됩니다.
- 4장에서 벌점을 2와 10으로 바꿔 각각 100회씩 반복하세요. 두 행동의 표본 평균을 학습하는 밴딧 예제입니다.
- Three.js 지형과 캐릭터, 절차적으로 만든 질감, Web Audio 음향을 사용합니다. 섬은 게임용 3D 장면입니다. 실제 MuJoCo와 PPO는 6~7장의 외부 실습으로 진행합니다. 노트북별 성능은 직접 측정해야 합니다.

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
