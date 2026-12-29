# 마이크로덕 · 첫걸음 그림 설명서

[첫 단계 열기](https://futurereadycampus.github.io/course-microduck/#step-1) · [무조코 실험](https://futurereadycampus.github.io/course-microduck/#step-4) · [오리섬 산책](https://futurereadycampus.github.io/course-microduck/island.html)

배송 전에 로봇의 몸과 학습 원리를 익히는 8장 24단계 설명서입니다. 실제 조립 지침은 제품 설명서를 따르세요.

1. 화면 속 오리의 머리, 무릎, 발을 눌러 보세요. **멈춤**을 누르고 막대를 움직이면 동작을 한 장면씩 살펴볼 수 있습니다.
2. 한 발을 들기 전 무게 중심이 움직이는 모습을 관찰하고, [기울이기 실험](https://futurereadycampus.github.io/course-microduck/#step-3)에서 30도와 40도를 비교해 보세요.
3. **원리와 실습 노트**를 열어 관찰한 내용을 남기세요. **목차**에서 단계를 다시 찾아볼 수 있습니다.

1장에서는 빈 곳을 한 번 누르거나 끌면 오리를 돌려 볼 수 있습니다. 휠, 두 손가락 또는 ＋와 − 버튼으로 크기를 바꾸고 **원위치**로 돌아오세요. 3단계에서는 오리를 좌우로 끌었다 놓으면 선택한 각도의 실험이 재생됩니다. WebGL2를 사용할 수 없으면 움직이는 그림과 단계별 버튼으로 학습할 수 있습니다.

마지막 페이지, 확인 표시, 단계별 메모는 같은 브라우저에 저장됩니다. 오리섬의 기존 도장과 일지 기록은 따로 유지됩니다.

## 실험 범위

- 1~2단계는 관절과 무게 이동의 순서를 보여 주는 설명용 동작입니다. 3단계는 [관절을 고정한 단순 모형](docs/practice/balance.xml)의 무조코 계산 기록입니다. 실제 제품의 전도 한계나 제어 성능을 나타내지 않습니다. `mujoco==4.2.0`이 설치된 환경에서 `python body-motion.py`로 초기 각도 10·20·30·40도에 대한 1.6초씩의 기록을 다시 만들 수 있습니다.
- 4~6단계에서는 MuJoCo에서 미리 계산한 기록을 재생합니다. 재계산하려면 mujoco 4.2.0 환경에서 `python measure.py`를 실행하세요. 20도 경사면에서 상자 밑면 마찰계수만 바꾼 두 조건을 비교합니다.
- 13~15단계는 두 행동의 평균 점수를 사용하는 교육용 학습 예시입니다. 실물에는 연결하지 않습니다.
- 17단계와 21단계의 노트에서 각각 맥과 RTX 3060 노트북의 별도 실습 안내를 열 수 있습니다.
- 실제 조립이나 보행 제어에 쓰는 도면이 아닙니다. 그림은 각 부분의 역할을 설명하기 위해 단순화했습니다.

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

## 실행 화면과 실험 자료

- [무조코 공식 사이트](https://mujoco.org/) · MuJoCo 4.2.0에서 [경사면 파일](docs/practice/slope.xml)을 열고 기본 시간 간격으로 550회 계산한 1.1초 시점의 직접 촬영 화면입니다. 마찰계수는 파랑 1, 주황 0.08입니다. 같은 크기와 질량의 상자를 사용했습니다. 내려받은 XML 파일을 MuJoCo의 simulate 창에 끌어 놓고 관찰할 수 있습니다.
- [Microduck Lab 화면 원본](https://github.com/jonathanhawkins/microduck-lab/blob/main/docs/media/viewer.png) · Jonathan Hawkins의 프로젝트에서 공개한 화면을 그대로 수록했습니다. [Apache 2.0](docs/screens/Apache-2.0.txt)

## 1장 오리 조립소

[첫 단계](https://futurereadycampus.github.io/course-microduck/#step-1)에서 **분해하기**를 누르세요. 점선을 따라 부품을 끌거나 이름을 누르면 부품을 끼우고 뺄 수 있습니다. **수수께끼**를 누르면 여섯 가지 부품을 찾는 문제가 무작위 순서로 나옵니다. 실제 정비 절차와 분해 순서는 다릅니다.

[공식 Microduck 모형](https://github.com/pollen-robotics/microduck_rl/tree/5cb94acc14fdaeca0e0e2b20e076b18761db0aaf/src/mjlab_microduck/robot/microduck) © Pollen Robotics. STL 39종을 단순화해 웹용으로 변환했습니다. 조립한 외형은 robot_walk.xml의 시각 요소 67개와 관절축 15개를 사용합니다. 색상, 동작과 분해 경로는 수업용으로 구성했습니다. [변환 모델과 원본의 이용 조건](docs/model-credit.txt)은 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)입니다. 상업적 사용은 이 라이선스에서 허용하지 않습니다.

위 버전의 microduck_rl을 준비한 뒤 저장소 루트에서 `pack-model.py` 상단의 명령을 실행하면 `docs/microduck.bin`을 다시 만들 수 있습니다.
