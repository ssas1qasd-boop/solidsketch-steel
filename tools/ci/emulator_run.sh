#!/usr/bin/env bash
# Runs inside reactivecircus/android-emulator-runner (emulator booted, adb connected).
# The owner's phone: 1080 x 2340 at 420 dpi, dark mode, 3-button navigation. Records the screen while the tests run.
set -u
OUT=ci-out; mkdir -p "$OUT"
# the 2-core CI emulator's System UI is slow: no "isn't responding" dialogs over the app (they are not the app's)
adb shell settings put global hide_error_dialogs 1 || true
adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS > /dev/null 2>&1 || true
adb shell wm size 1080x2340
adb shell wm density 420
adb shell cmd uimode night yes
adb shell cmd overlay enable-exclusive --category com.android.internal.systemui.navbar.threebutton || adb shell cmd overlay enable com.android.internal.systemui.navbar.threebutton
adb shell settings put secure navigation_mode 0 || true
sleep 3
adb shell wm size > "$OUT/device.txt"; adb shell wm density >> "$OUT/device.txt"; adb shell cmd uimode night >> "$OUT/device.txt"
adb shell cmd overlay list | grep -i navbar >> "$OUT/device.txt" || true
adb logcat -c || true

# screen recording: screenrecord stops after 180 s, so record in segments until the tests end
rm -f "$OUT/.stop"
( i=0; while [ ! -f "$OUT/.stop" ]; do i=$((i+1)); adb shell screenrecord --bit-rate 4000000 --time-limit 175 "/sdcard/ci_rec_$i.mp4" || sleep 2; done ) &
REC=$!

START=$(date +%s)
./gradlew --no-daemon :app:connectedDebugAndroidTest -Pabis=x86_64 -PskipUiGolden -Pandroid.testInstrumentationRunnerArguments.notClass=com.solidsketchapp.steel.C04RecordingTest,com.solidsketchapp.steel.T11V1RecordingTest,com.solidsketchapp.steel.T105V1RecordingTest,com.solidsketchapp.steel.T169V1RecordingTest,com.solidsketchapp.steel.T57V1RecordingTest,com.solidsketchapp.steel.T59V1RecordingTest,com.solidsketchapp.steel.T60wV1RecordingTest,com.solidsketchapp.steel.T7tV1RecordingTest,com.solidsketchapp.steel.T13bV1RecordingTest,com.solidsketchapp.steel.T13cV1RecordingTest,com.solidsketchapp.steel.TS56V1RecordingTest,com.solidsketchapp.steel.T176V1RecordingTest,com.solidsketchapp.steel.T126V1RecordingTest,com.solidsketchapp.steel.T137V1RecordingTest,com.solidsketchapp.steel.T152V1RecordingTest,com.solidsketchapp.steel.T125V1RecordingTest,com.solidsketchapp.steel.T124V1RecordingTest,com.solidsketchapp.steel.T77V1RecordingTest,com.solidsketchapp.steel.T42V1RecordingTest,com.solidsketchapp.steel.T33tV1RecordingTest,com.solidsketchapp.steel.T14jV1RecordingTest,com.solidsketchapp.steel.T6V1RecordingTest,com.solidsketchapp.steel.T134V1RecordingTest,com.solidsketchapp.steel.T106V1RecordingTest,com.solidsketchapp.steel.T102V1RecordingTest,com.solidsketchapp.steel.T41V1RecordingTest,com.solidsketchapp.steel.T40V1RecordingTest,com.solidsketchapp.steel.T60V1RecordingTest,com.solidsketchapp.steel.C14RecordingTest,com.solidsketchapp.steel.C02C09RecordingTest,com.solidsketchapp.steel.C13RecordingTest,com.solidsketchapp.steel.C20RecordingTest,com.solidsketchapp.steel.C05RecordingTest,com.solidsketchapp.steel.C06RecordingTest,com.solidsketchapp.steel.C07RecordingTest,com.solidsketchapp.steel.C01RecordingTest,com.solidsketchapp.steel.C18RecordingTest,com.solidsketchapp.steel.C19RecordingTest,com.solidsketchapp.steel.C03RecordingTest,com.solidsketchapp.steel.C17RecordingTest,com.solidsketchapp.steel.X02RecordingTest,com.solidsketchapp.steel.C08RecordingTest,com.solidsketchapp.steel.T144V1RecordingTest,com.solidsketchapp.steel.T144V2RecordingTest,com.solidsketchapp.steel.T142V1RecordingTest,com.solidsketchapp.steel.T142V2RecordingTest,com.solidsketchapp.steel.T101V1RecordingTest,com.solidsketchapp.steel.T29V2RecordingTest,com.solidsketchapp.steel.T29V1RecordingTest,com.solidsketchapp.steel.T32V1RecordingTest,com.solidsketchapp.steel.T32V2RecordingTest,com.solidsketchapp.steel.T34V1RecordingTest,com.solidsketchapp.steel.T119V1RecordingTest,com.solidsketchapp.steel.T119V2RecordingTest,com.solidsketchapp.steel.T50V1RecordingTest,com.solidsketchapp.steel.T50V2RecordingTest,com.solidsketchapp.steel.T14V1RecordingTest,com.solidsketchapp.steel.T14V2RecordingTest,com.solidsketchapp.steel.T2V1RecordingTest,com.solidsketchapp.steel.T2V2RecordingTest,com.solidsketchapp.steel.T27V1RecordingTest,com.solidsketchapp.steel.T1002V1RecordingTest,com.solidsketchapp.steel.TcapV1RecordingTest,com.solidsketchapp.steel.T146V1RecordingTest,com.solidsketchapp.steel.T146V2RecordingTest,com.solidsketchapp.steel.T35V1RecordingTest,com.solidsketchapp.steel.T35V2RecordingTest,com.solidsketchapp.steel.T32tV1RecordingTest,com.solidsketchapp.steel.T32tV2RecordingTest,com.solidsketchapp.steel.T141V1RecordingTest,com.solidsketchapp.steel.T141V2RecordingTest,com.solidsketchapp.steel.T143V1RecordingTest,com.solidsketchapp.steel.T129V1RecordingTest,com.solidsketchapp.steel.T129V2RecordingTest,com.solidsketchapp.steel.T184V1RecordingTest,com.solidsketchapp.steel.T187V1RecordingTest,com.solidsketchapp.steel.T147V1RecordingTest,com.solidsketchapp.steel.T186V1RecordingTest,com.solidsketchapp.steel.T103V1RecordingTest,com.solidsketchapp.steel.T71V1RecordingTest,com.solidsketchapp.steel.T71V2RecordingTest,com.solidsketchapp.steel.T1014V1RecordingTest,com.solidsketchapp.steel.T1014V2RecordingTest,com.solidsketchapp.steel.T1042V1RecordingTest,com.solidsketchapp.steel.T1047V1RecordingTest,com.solidsketchapp.steel.T1068V1RecordingTest,com.solidsketchapp.steel.T1068V2RecordingTest,com.solidsketchapp.steel.T30V1RecordingTest,com.solidsketchapp.steel.T37V1RecordingTest,com.solidsketchapp.steel.T39V1RecordingTest,com.solidsketchapp.steel.T1047V2RecordingTest,com.solidsketchapp.steel.T1042V2RecordingTest --stacktrace > "$OUT/connected.log" 2>&1
RC=$?
echo "$(( $(date +%s) - START ))" > "$OUT/connected_seconds.txt"
echo "$RC" > "$OUT/connected_rc.txt"

touch "$OUT/.stop"; adb shell pkill -INT screenrecord || true; sleep 4; kill $REC 2>/dev/null || true; wait $REC 2>/dev/null || true
for f in $(adb shell ls /sdcard/ | tr -d '\r' | grep '^ci_rec_.*\.mp4$'); do adb pull "/sdcard/$f" "$OUT/$f" || true; done

# Parity video (docs/steel/PARITY.md, standing rule): the connection's own recording, in a second pass with no other
# screenrecord running (C04RecordingTest starts and stops its own). Pass 1's screenshots and reports are kept.
A=app/build/outputs/connected_android_test_additional_output; R1="$OUT/pass1"; mkdir -p "$R1"
cp -r "$A" "$R1/additional" 2>/dev/null || true; cp -r app/build/reports/androidTests "$R1/reports" 2>/dev/null || true; cp -r app/build/outputs/androidTest-results "$R1/results" 2>/dev/null || true
# The connection being delivered now (C04 and C14 recordings were delivered with their own runs; set REC_CLASSES to run them again)
REC_CLASSES="${REC_CLASSES:-T11V1RecordingTest T105V1RecordingTest T169V1RecordingTest T57V1RecordingTest T59V1RecordingTest T60wV1RecordingTest T7tV1RecordingTest T13bV1RecordingTest T13cV1RecordingTest TS56V1RecordingTest}"
for CLS in $REC_CLASSES; do
  adb shell rm -f /sdcard/t102v1_rec.mp4 /sdcard/t41v1_rec.mp4 /sdcard/t40v1_rec.mp4 /sdcard/t60v1_rec.mp4 /sdcard/t39v1_rec.mp4 /sdcard/t37v1_rec.mp4 /sdcard/t30v1_rec.mp4 /sdcard/t1068v1_rec.mp4 /sdcard/t1068v2_rec.mp4 /sdcard/t1047v1_rec.mp4 /sdcard/t1047v2_rec.mp4 /sdcard/t1042v1_rec.mp4 /sdcard/t1042v2_rec.mp4 /sdcard/t1014v1_rec.mp4 /sdcard/t1014v2_rec.mp4 /sdcard/t14v1_rec.mp4 /sdcard/t14v2_rec.mp4 /sdcard/t2v1_rec.mp4 /sdcard/t2v2_rec.mp4 /sdcard/t27v1_rec.mp4 /sdcard/t1002v1_rec.mp4 /sdcard/tcapv1_rec.mp4 /sdcard/t146v1_rec.mp4 /sdcard/t146v2_rec.mp4 /sdcard/t35v1_rec.mp4 /sdcard/t35v2_rec.mp4 /sdcard/t32tv1_rec.mp4 /sdcard/t32tv2_rec.mp4 /sdcard/t141v1_rec.mp4 /sdcard/t141v2_rec.mp4 /sdcard/t143v1_rec.mp4 /sdcard/t129v1_rec.mp4 /sdcard/t129v2_rec.mp4 /sdcard/t184v1_rec.mp4 /sdcard/t187v1_rec.mp4 /sdcard/t147v1_rec.mp4 /sdcard/t186v1_rec.mp4 /sdcard/c02_rec.mp4 /sdcard/c09_rec.mp4 /sdcard/c04_rec.mp4 /sdcard/c14_rec.mp4 /sdcard/c13_rec.mp4 /sdcard/c20_rec.mp4 /sdcard/c05_rec.mp4 /sdcard/c06_rec.mp4 /sdcard/c07_rec.mp4 /sdcard/c01_rec.mp4 /sdcard/c18_rec.mp4 /sdcard/c19_rec.mp4 /sdcard/c03_rec.mp4 /sdcard/c17_rec.mp4 /sdcard/x02_rec.mp4 /sdcard/c08_rec.mp4 /sdcard/t144v1_rec.mp4 /sdcard/t144v2_rec.mp4 /sdcard/t101v1_rec.mp4 /sdcard/t29v2_rec.mp4 /sdcard/t29v1_rec.mp4 /sdcard/t142v1_rec.mp4 /sdcard/t142v2_rec.mp4 /sdcard/t32v1_rec.mp4 /sdcard/t32v2_rec.mp4 /sdcard/t34v1_rec.mp4 /sdcard/t119v1_rec.mp4 /sdcard/t119v2_rec.mp4 /sdcard/t50v1_rec.mp4 /sdcard/t50v2_rec.mp4 /sdcard/t103v1_rec.mp4 /sdcard/t71v1_rec.mp4 /sdcard/t71v2_rec.mp4 || true /sdcard/t6v1_rec.mp4 /sdcard/t14jv1_rec.mp4 /sdcard/t33tv1_rec.mp4 /sdcard/t42v1_rec.mp4 /sdcard/t77v1_rec.mp4 /sdcard/t124v1_rec.mp4 /sdcard/t125v1_rec.mp4 /sdcard/t126v1_rec.mp4 /sdcard/t137v1_rec.mp4 /sdcard/t152v1_rec.mp4 /sdcard/t176v1_rec.mp4 /sdcard/t11v1_rec.mp4 /sdcard/t105v1_rec.mp4 /sdcard/t169v1_rec.mp4 /sdcard/t57v1_rec.mp4 /sdcard/t59v1_rec.mp4 /sdcard/t60wv1_rec.mp4 /sdcard/t7tv1_rec.mp4 /sdcard/t13bv1_rec.mp4 /sdcard/t13cv1_rec.mp4 /sdcard/ts56v1_rec.mp4
  ./gradlew --no-daemon :app:connectedDebugAndroidTest -Pabis=x86_64 -PskipUiGolden -Pandroid.testInstrumentationRunnerArguments.class=com.solidsketchapp.steel.$CLS --stacktrace > "$OUT/${CLS}.log" 2>&1
  echo $? > "$OUT/${CLS}_rc.txt"
  for v in t102v1 t41v1 t40v1 t60v1 t39v1 t37v1 t30v1 t1068v1 t1068v2 t1047v1 t1047v2 c02 c09 c04 c14 c13 c20 c05 c06 c07 c01 c18 c19 c03 c17 x02 c08 t144v1 t144v2 t142v1 t142v2 t101v1 t29v1 t29v2 t32v1 t32v2 t34v1 t119v1 t119v2 t50v1 t50v2 t14v1 t14v2 t2v1 t2v2 t27v1 t1002v1 tcapv1 t146v1 t146v2 t35v1 t35v2 t32tv1 t32tv2 t141v1 t141v2 t143v1 t129v1 t129v2 t184v1 t187v1 t147v1 t186v1 t103v1 t71v1 t71v2 t1014v1 t1014v2 t1042v1 t1042v2 t6v1 t14jv1 t33tv1 t42v1 t77v1 t124v1 t125v1 t126v1 t137v1 t152v1 t176v1 t11v1 t105v1 t169v1 t57v1 t59v1 t60wv1 t7tv1 t13bv1 t13cv1 ts56v1; do adb pull /sdcard/${v}_rec.mp4 "$OUT/$(echo $v | tr a-z A-Z)_recording.mp4" 2>/dev/null || true; done
  mkdir -p "$R1/${CLS}_additional"; cp -r "$A/." "$R1/${CLS}_additional/" 2>/dev/null || true
done
for CLS in $REC_CLASSES; do cp -rn "$R1/${CLS}_additional/." "$A/" 2>/dev/null || true; done
mkdir -p "$A"; cp -rn "$R1/additional/." "$A/" 2>/dev/null || true
rm -rf app/build/reports/androidTests app/build/outputs/androidTest-results
cp -r "$R1/reports" app/build/reports/androidTests 2>/dev/null || true; cp -r "$R1/results" app/build/outputs/androidTest-results 2>/dev/null || true
for CLS in $REC_CLASSES; do tail -n 30 "$OUT/${CLS}.log"; done
adb logcat -d > "$OUT/logcat.txt" || true
tail -n 60 "$OUT/connected.log"
exit 0   # the result is read from connected_rc.txt (the summary step fails the job)
