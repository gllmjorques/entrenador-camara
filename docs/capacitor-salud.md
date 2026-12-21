# Relojes y pulsómetros en la app empaquetada (Capacitor)

La capa está en `health.js` y no depende de ninguna marca. En el navegador queda desactivada sola, salvo el pulso en directo por Web Bluetooth en Chrome para Android y escritorio. Ahí ya se puede probar.

## Plugins

| Para qué | Plugin | Plataformas |
|---|---|---|
| Pulso en directo (perfil Bluetooth estándar 0x180D / 0x2A37) | `@capacitor-community/bluetooth-le` (MIT) | iOS y Android |
| Datos después del entreno: pulso, calorías, sueño, pulso en reposo y VFC | `@capgo/capacitor-health` (comprobar la licencia antes de publicar) | iOS (HealthKit) y Android (Health Connect, Android 8+) |

```bash
npm i @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android
npm i @capacitor-community/bluetooth-le @capgo/capacitor-health
npx cap sync
```

La app no tiene build: `health.js` usa los plugins a través de `window.Capacitor.Plugins` (`BluetoothLe` y `Health`), así que no hace falta importarlos en el código.

## iOS
- Capacidad **HealthKit** en Xcode (solo lectura).
- `Info.plist`:
  - `NSHealthShareUsageDescription`: «REPSCOPE lee tu pulso, calorías, sueño y recuperación para ajustar tu entreno.»
  - `NSHealthUpdateUsageDescription`: obligatorio aunque no escribamos.
  - `NSBluetoothAlwaysUsageDescription`: «Para ver tu pulso en directo desde tu banda o reloj.»
  - `NSMotionUsageDescription`: para la comprobación de «móvil recto».

## Android
- Health Connect: permisos de lectura `READ_HEART_RATE`, `READ_ACTIVE_CALORIES_BURNED`, `READ_SLEEP`, `READ_RESTING_HEART_RATE` y `READ_HEART_RATE_VARIABILITY`. También hace falta la actividad con la política de privacidad que pide el plugin. Sin permiso de historial, solo se leen los últimos 30 días.
- Bluetooth: `BLUETOOTH_SCAN` y `BLUETOOTH_CONNECT` (Android 12+), y `ACCESS_FINE_LOCATION` en Android 11 o anterior.

## Qué hace la app con los datos
- **En directo** (cámara y descanso): pulso grande con color por zona (FC máx = 208 − 0,7 × edad), y pulso medio y máximo por serie y por ejercicio en el informe.
- **Al terminar**: pulso y calorías del reloj en ese intervalo, más sueño, pulso en reposo y VFC frente a la media de 7 días. Si la recuperación es baja (menos de 6 h de sueño, pulso en reposo 5 lpm por encima o VFC un 15 % por debajo), lo avisa en el informe y al empezar el siguiente entreno.

## Amazfit Helio Strap
- **Pulso en directo**: activar la emisión de pulso en la app Zepp y pulsar «Conectar pulsómetro» en Progreso. **Pendiente de probar**: que su emisión use el perfil estándar 0x180D.
- **Después**: Zepp sincroniza con Apple Salud o Health Connect. Hay que activarlo en Zepp.

## Pruebas pendientes con el dispositivo real
1. Helio Strap emitiendo y conectado desde Chrome en Android (ya funciona en la web).
2. App iOS: permiso de HealthKit, informe con los datos del reloj y aviso de recuperación.
3. App Android: Health Connect, con el mismo flujo.
