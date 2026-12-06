#!/bin/bash
set -x
PKG=com.mohamedahmed.tamanina
OUT=ci/out
mkdir -p $OUT
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
adb shell settings put global animator_duration_scale 0
adb install -r app.apk || adb install -r -d app.apk
adb shell pm grant $PKG android.permission.POST_NOTIFICATIONS || true
adb shell am start -n $PKG/.MainActivity
sleep 12
adb exec-out screencap -p > $OUT/01-home.png
adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; adb pull /sdcard/ui.xml $OUT/ui-home.xml >/dev/null 2>&1
adb shell input tap 972 1830; sleep 5; adb exec-out screencap -p > $OUT/02-reciters.png
adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; adb pull /sdcard/ui.xml $OUT/ui-reciters.xml >/dev/null 2>&1
adb shell input tap 540 1830; sleep 5; adb exec-out screencap -p > $OUT/03-dhikr.png
adb shell input tap 324 1830; sleep 4; adb exec-out screencap -p > $OUT/04-favs.png
adb shell input tap 108 1830; sleep 4; adb exec-out screencap -p > $OUT/05-friends.png
adb shell am start -n $PKG/.QiblaActivity; sleep 5; adb exec-out screencap -p > $OUT/06-qibla.png
adb shell am start -n $PKG/.MushafActivity; sleep 12; adb exec-out screencap -p > $OUT/07-mushaf.png
adb shell am start -n $PKG/.SettingsActivity; sleep 4; adb exec-out screencap -p > $OUT/08-settings.png
adb shell am start -n $PKG/.PlayerActivity; sleep 4; adb exec-out screencap -p > $OUT/09-player.png
adb logcat -d -v brief > $OUT/logcat.txt
