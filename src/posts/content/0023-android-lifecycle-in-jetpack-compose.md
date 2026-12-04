---
title: Jetpack Compose 시대, Android 생명주기 아직도 중요할까?
description: XML 다뤄본 적 없는 영크크는 울어요
date: 2026-12-04
category: 개발
tags: [Android, JetpackCompose, 생명주기, Kotlin]
---

## 배경

Android 개발자로서 면접을 준비하다 보면 꼭 마주치게 되는 주제가 있는데 바로 **Activity의 생명주기**다. 난감한 점은 최근 Android 앱의 대다수는 Jetpack Compose로 개발이 이루어지고 있다는 사실이다. Android는 [공식 블로그](https://android-developers.googleblog.com/2026/07/five-years-of-jetpack-compose.html)에서 2026년 7월 기준 상위 1,000개 앱의 68% 이상이 Compose를 쓴다고 발표했다. 2/3이나 되는 수치이므로, 웬만해서는 Compose로 전환이 이루어졌거나 진행 중이라고 해석하는 편이 좋겠다.

어쨌든 다시 원래 주제로 돌아와서, 기존 XML 기반 개발 방식에서는 여러 Activity를 다루어야 했고, 생명주기 함수도 개발자가 직접 만지는 경우가 많았다. 그러나 Jetpack Compose의 모든 UI 관련 작업은 **단일 Activity에서 모두 처리**되어 여러 Activity를 만질 일이 없으며, 생명주기 관리 역시 **고도로 추상화**되어 개발자가 직접적으로 건들 일이 없어졌다.

심지어 나는 Android 앱 개발을 Jetpack Compose로 시작했기에 XML 개발은 단 한 번도 해 본 적이 없다. 그런데 면접에서는 생명주기에 대한 질문을 계속 던진다고 하니, XML 경험이 없는 나로서는 미칠 노릇이었던 것이다.

그래서 이번 게시물에서는 Android의 **Activity 생명주기**에 대해 간단히 살핀 후 Jetpack Compose에서도 생명주기에 대한 이해가 필요한지 여부를 살펴봄으로써, 최근 시류를 고려했을 때의 생명주기의 중요성에 대한 판단을 내려보려 한다.

## Activity의 생명주기

![Activity의 생성부터 재시작과 종료까지의 생명주기 흐름도](/post/0023-android-lifecycle-in-jetpack-compose/activity-lifecycle.png)

생명주기는 Android의 UI를 담당하는 Activity가 사용자에게 노출되고, 사라지며, 가려지거나, 다른 앱으로 전환되는 모든 과정에서 가질 수 있는 여러 상태를 포괄하는 단어다.

굳이 구분하자면 `Started`, `Resumed` 등 우리가 익히 아는 **상태**(state)가 존재하고, 각 상태 간 전환이 이루어질때 실행되는 **콜백 함수**(callback)도 존재한다.

## 콜백 함수

Activity 클래스는 생명주기 전환에 따른 다음 7개의 콜백 함수를 제공한다:

- `onCreate`
- `onStart`
- `onRestart`
- `onResume`
- `onPause`
- `onStop`
- `onDestroy`

이상의 콜백들은 위 흐름도와 Activity의 상태에 따라 호출되는데, 각 콜백들이 호출되는 타이밍과 특징은 아래와 같다.

### `onCreate`

> 콜백 `onCreate`는 Activity가 최초 생성될 때 실행된다.

이 콜백이 호출되는 시점은 Activity가 생성되어 `Created` 상태를 가질 때이다. Activity와 뷰 모델을 바인딩하고, 특히 해당 Activity의 이전 상태를 `Bundle` 타입의 변수 `savedInstanceState`로 불러온다.

여기서 끝나지 않는다. 앱이 `onCreate`를 호출하고 관련된 콜백과 함수의 실행이 끝나면, Activity는 즉시 상태를 `Started`로 변경하고 다음 콜백 함수인 `onStart`와 `onResume`의 호출을 시도한다.

### `onStart`

> 콜백 `onStart`는 Activity가 사용자에게 보이는 것을 의미한다.

이 콜백이 호출되었다는 건 Activity가 사용자에게 보일 준비가 완료되었음을 의미한다. (다시 말하면 상호작용이 가능하지는 않을 수 있다는 점도 함의한다.) 단순히 화면에 보이기 위한 준비 외에도 사용자와의 상호작용 준비까지 마친 상태이다.

마찬가지로 `Started` 상태에 머물지 않고 준비가 끝나게 되면 `onResume` 콜백으로 이어진다.

### `onResume`

> 콜백 `onResume`은 Activity가 포어그라운드(foreground)에 올라와 사용자에게 보이면서도 상호작용도 가능한 상태를 말한다.

이 시점이 우리가 상식적으로 생각하는 '앱을 사용하는 순간'이다. Activity가 디스플레이에 렌더링되고, 사용자 상호작용을 받아 처리한다. Activity가 `Resumed` 상태에 진입하면, 그 액티비티에 묶여 있으면서 해당 Activity의 생명주기 변화를 감지할 수 있는 다른 컴포넌트들도 `ON_RESUME` 이벤트를 받고 필요한 작업을 처리하게 된다. 예를 들어 카메라 프리뷰를 시작한다던지 등...

만약 이 상태에서 인터럽트 이벤트가 발생하거나 비슷한 이유로 앱이 화면에서 잠시 내려가야 한다면, `onPause` 이벤트로 이어진다.

### `onPause`

> 콜백 `onPause`는 사용자가 Activity를 떠나는 시점에 호출된다.

앱 실행을 방해하는 인터럽트가 발생하거나, 멀티 윈도우 모드에서 포커스가 다른 앱으로 이동하는 등의 이유로 사용자가 Activity를 떠나려고 할 때 `onPause`가 호출된다. 단, 이건 Android 9 이하에서만 해당되는 내용이고, 10 이상에서는 동시에 2개 이상의 Activity가 `Resumed` 상태일 수 있다는 점은 짚고 넘아간다 또한, `Paused`는 콜백 이름대로 잠깐 멈춘다는 의미지 Activity의 파괴를 의미하는 건 아니다.

마찬가지로 Activity에 묶인 생명주기를 추적하는 컴포넌트들은 `ON_PAUSE` 이벤트를 받고 그에 따른 적절한 후속 작업을 수행한다. 예를 들어 카메라 프리뷰를 종료한다던지 등...

또한, 여전히 사용자에게 보여질 준비는 되어 있는 상태이기 때문에, `Paused` 상태라고 하더라도 사용자에게 Activity가 전부 노출되는 경우가 있을 수도 있다. 예를 들어 멀티 윈도우 환경에서 포커스가 없는 앱은 `Paused` 상태이지만 포커스가 가 있는 앱과 함께 Fully-rendered된다.

Android 공식 문서에는 다음과 같은 흥미로운 내용도 있다:

> "`onPause` 실행은 매우 짧고 쓰기 작업을 수행하기에 충분한 시간을 반드시 제공하지는 않습니다. 그렇기에, DB 트랜잭션, 네트워크 요청 전송, 사용자 데이터나 앱 데이터를 저장하기 위해 `onPause`를 사용하지 마세요. 이러한 작업들은 메소드가 끝나기 전에 완료되지 않을 수도 있습니다."
> "`onPause` execution is very brief and does not necessarily offer enough time to perform save operations. For this reason, **don't** use `onPause` to save application or user data, make network calls, or execute database transactions. Such work might not complete before the method completes."

아무튼, 여기서는 2가지 선택지로 갈리는데...
- Activity가 다시 동작해야 하는 경우 `onResume`이 호출되고,
- Activity가 더 이상 보이지 않는 경우 `onStop`이 호출된다.

### `onStop`

> 콜백 `onStop`은 앱이 더 이상 사용자에게 보이지 않아야 하는 시점에 실행된다.

이때 Activity는 `Stopped` 상태에 진입하고, `onStop` 콜백을 실행한다. `onStop`은 다른 액티비티가 올라와서 디스플레이에서 렌더링되는 도중에 실행될 수도 있다. 마찬가지로 `ON_STOP` 이벤트가 연관 컴포넌트에 전달된다.

Android 공식 문서는 이 시점에서 앱이 사용자에게 보이지 않을 때에는 불필요한 자원을 해제하라고 말한다. 또한, CPU 집약적인 종료 작업들도 이때 같이 실행하라고 한다.

중요한 점은 `Stopped` 상태에 진입해도 Activity가 메모리에서 사라지는 건 아니라는 점이다. 상태 등 데이터는 여전히 유지되지만, 보이지 않을 뿐이다. 나중에 `Resumed` 상태로 전이되는 경우, 이 데이터들은 그대로 복구/재사용된다.

또한, 시스템이 백그라운드 프로세스를 종료하면 `onDestroy`가 호출되지 않을 수도 있다. 개발자가 의도했던 Graceful Shutdown이 이루어지지 않을 수도 있다는 뜻이다.

여기서도 2가지 선택지로 갈린다.
- Activity가 다시 사용자에게 보여야 하는 경우 `onRestart`가 호출되고,
- Activity가 더 이상 필요하지 않을 때 `onDestroy`가 호출된다.

### `onRestart`

> 콜백 `onRestart`는 중단된 Activity가 돌아올 때 `onStart` 호출 직전 실행된다.

홈 화면으로 나갔다가 다시 앱으로 돌아오는 경우가 대표적이다. 기존 Activity 인스턴스가 메모리에 남아 있다면 `onRestart`부터 시작해 `onStart`, `onResume`으로 이어진다.

앱을 벗어난 사이에 시스템이 프로세스를 종료했다면, 돌아올 때는 새 Activity 인스턴스가 만들어지면서 `onCreate`부터 다시 시작한다.

### `onDestroy`

> 콜백 `onDestroy`는 Activity가 파괴되기 직전에 실행된다.

보통 2가지 원인이다:
- Activity가 완전히 완료된 경우, 또는 쉽게 풀어 말해 그 자신의 역할을 다 하여 이제 필요가 없어진 경우.
- 화면 회전, 라이트/다크 모드 토글 등 구성 변경(configuration change) 발생 시

이 시점에서도 역시 `ON_DESTROY` 이벤트가 관련 컴포넌트에 전달되며, 컴포넌트들도 이 이벤트를 수령하고 Activity의 파괴 전에 자신들의 자원을 정리하게 된다. 다만 예외가 있는데, 만약 이 콜백이 구성 변경에 의해 발생한 것이라면 화면 표시에 필요한 데이터는 어디선가 보존되었다가 파괴 후 재생성 뒤에 그대로 복구된다. 그게 아니라 완전 종료라면, 뷰 모델의 `onCleared` 메소드가 호출되고 화면 표시에 필요한 데이터까지 전부 정리.

`onDestroy`는 Activity가 가장 마지막으로 받는 이벤트이며, 그렇기 때문에 `onStop`과 같은 이전 콜백들에서 해제되지 않은 자원들을 전부 정리해버린다.

## Jetpack Compose에서는?

자, 그럼 제일 중요한 논의다. 지금까지 간단히 살펴본 생명주기 개념과 콜백들은 Jetpack Compose 기반에서 앱을 개발할 때에도 사용될까?

정답은 **아니다**이다. 이 점은 Google도 명시적으로 언급하고 있는 부분이다.

> Compose에서는, `onStart`나 `onResume`과 같은 Activity 콜백 내에 비즈니스 로직이나 옵저버 등을 직접 추가하는 행위는 피하세요. 대신, 자동적으로 UI의 화면 표출 여부를 감지하고 동작하는, 생명주기를 인식하는 이펙트와 상태를 인식하는 옵저버를 사용하세요.
> In Compose, avoid placing business logic or manual observer setup directly within activity callbacks like `onStart` or `onResume`. Instead, use Lifecycle-aware effects and state-aware observers that automatically align with the UI's presence on screen.

이유는 크게 2가지이다:

### 단일 Activity만 사용됨

Compose는 기본적으로 여러 페이지 렌더링에 오직 1개의 Activity만 사용한다. 그래서 여러 Activity가 순환하며 생명주기가 바뀌는 일이 일어날 수가 없다.

이전에는 페이지 하나마다 Activity를 하나씩 만들곤 했다. 그래서 여러 Activity의 초기화와 정리에 관한 코드를 전부 콜백 함수 내에 일일이 작성해줘야 했다. 그러나 Compose에서는 오직 단일 Activity로 모든 Composable의 구성-재구성-폐기(composition-recomposition-disposal) 생명주기를 처리하기 때문에, Activity가 올라온 뒤 생명주기에 변화가 발생할 일이 없다. 계속 `Resumed` 상태일 것이니까.

### 생명주기 제어가 추상화됨

위보다도 더 근본적인 이유인데, 기존에는 개발자가 직접 해야 했던 생명주기 관리를 이제는 Compose가 추상화된 여러 함수와 기능들로 대신 해준다.

그래서 개발자가 콜백을 만질 이유가 없다. 왜? Compose가 대신 해 주니까. 가장 대표적인 예시로 `collectAsStateWithLifecycle` 함수가 있다. 이 함수는 순수 Kotlin 자료형 `Flow`를 Android 생명주기와 알아서 동기화되는 `State`로 변환해준다. 개발자는 순수 Kotlin 자료형을 Android에 맞게 리팩터링하지 않아도 되고, 리팩터링한 후 생명주기 콜백마다 필요한 코드를 추가해줄 필요가 없다. 할 일이 이중으로 줄어든 것이다.

## 그럼에도 불구하고

하지만, 안타깝다고 해야 할지, 그럼에도 불구하고 우리는 어느 정도는 생명주기에 대해 알고 있을 필요가 있다. 그 이유는 생명주기에 대해 아는 것이 여전히 꼼꼼한 최적화에 도움을 줄 수 있기 때문이다.

### 생명주기를 고려한 `Flow` 수집하기

당장 위에서 언급한 `collectAsStateWithLifecycle`만 봐도 그렇다. 사실 우리는 `collectAsState`도 쓸 수 있다. 근데 왜 안 쓰는가? 후자는 Activity의 생명주기에 맞춰져 있지 않기 때문에, 불필요한 자원 소모가 발생할 수 있기 때문이다.

전자는 액티비티(Compose)가 화면에서 내려가 상태가 `Started` 미만이 되는 경우, 수집을 중단한다. 그러나 후자는 생명주기? 그런 건 모르기 때문에 Activity가 내려가든 말든 백그라운드에서도 수집을 지속한다. 필요 없는 값을 계속 수집하는 로직이 돌아가고 있는 건 성능 낭비다.

### 부수 효과(effect) 최적화하기

또 한 가지 케이스가 있다 (shout out to ChatGPT):

```kt
LaunchedEffect(Unit) {
    while (true) {
        delay(1_000)
        viewModel.refresh()
    }
}
```

위 Compose의 부수 효과(effect) 코드는 ChatGPT에 따르면 홈 버튼을 눌러도 취소되지 않는다고 한다. 왜냐하면 역시 생명주기가 뭔지 하나도 모르기 때문이다. 이 부수 효과 코드는 Compose의 생명주기(구성-재구성-폐기)는 알고 있지만 Activity의 생명주기는 모른다. 그렇기 때문에 **Activity가 중단되어도 구성**(composition)**이 유지된다면 Composable이 살아 있다고 간주**하여 부수 효과를 계속 실행하게 되는 것이다.

```kt
val lifecycle = LocalLifecycleOwner.current.lifecycle

LaunchedEffect(lifecycle) {
    lifecycle.repeatOnLifecycle(Lifecycle.State.STARTED) {
        while (true) {
            delay(1_000)
            viewModel.refresh()
        }
    }
}
```

그래서 코드를 위처럼 수정해야 빡빡한 최적화가 가능하다. 위 코드는 Compose의 생명주기에 더해 Activity의 생명주기까지 고려한 것으로, 진정한 의미에서 개발자가 생각하기에 '앱이 화면을 벗어났을 때' 실행이 중단된다.

### 다양한 부수 효과 유틸리티 활용하기

Compose는 다양한 부수 효과 유틸리티를 제공하는데, 그 중 일부는 Android 생명주기와 직결되어 있다.

|이름|용도|
|---|---|
|`LaunchedEffect`|코루틴 실행|
|`DisposableEffect`|구성 중에만 사용되는 리스너 또는 자원 등록과 해제|
|`LifecycleStartEffect`|화면이 보이는 동안(`ON_START`부터 `ON_STOP`까지)의 작업|
|`LifecycleResumeEffect`|화면이 활성화된 동안(`ON_RESUMED`부터 `ON_PAUSE`까지)의 작업|

아래 2가지를 보자. 위에서 알아보았던 생명주기 상태 중 2가지 - `Started`, `Resumed` - 를 이름에 직접 포함하고 있다. 해당 부수 효과 API들이 만들어진 가장 주된 이유도 역시 생명주기다.

Google이 바보가 아니라면, 위 API들을 만들어 둔 이유가 분명 있을 것이다. 그리고 실제로 필요한 사례들이 있다. 예를 들어, 상호작용 센서처럼 화면이 활성화(`Resumed` 상태)되어 있을 때만 필요한 자원은, 화면이 보이기만 하는 경우(`Started` 상태)에는 필요하지 않다. 필요한 동안만 센서 구독을 유지하여 센서 동작에 필요한 전력 소모량을 줄이고 싶다면, `LifecycleResumeEffect`를 쓸 수 있다는 것이다.

## 결론

생명주기의 중요성은 최근 Android 개발 흐름에서는 흐릿해진 게 맞는 것 같다. 확실히 직접적으로 코드 내에서 사용되거나 볼 수 있는 기회 자체가 줄어들었기 때문이다.

하지만 여전히 앱은 Activity의 생명주기에 맞춰 동작한다. 그렇기 때문에 더욱 더 철저한 수준의 최적화를 위해서는 생명주기를 반드시 알고 있어야만 한다.

따라서 이제는 사용하지 않는다고 방구석 한 켠에 밀어두지 말고, 심심할 때 한 번 정도 꺼내어 "이런 개념이 있었지..." 정도로는 기억해두도록 하자. 생명주기를 고려한 사소해 보이지만 세밀한 최적화로 화면 반응을 500 ms 줄이는 일이, 고객 n명의 이탈을 막는 결과로 이어질지 모를 일이다.

## 참고 문헌

- [The activity lifecycle | Android Developers](https://developer.android.com/guide/components/activities/activity-lifecycle)
- [androidx.lifecycle.compose | Android Developers](https://developer.android.com/reference/kotlin/androidx/lifecycle/compose/package-summary#extension-functions)
- [State | Android Developers](https://developer.android.com/reference/kotlin/androidx/compose/runtime/State)
