import fs from "node:fs";
import path from "node:path";
import { execFileSync as call } from "node:child_process";
import { homedir } from "node:os";
const { ANDROID_HOME: sdk, BUILD_TOOLS, ANDROID_JAR, ECJ_JAR } = process.env;
const tools = BUILD_TOOLS || path.join(sdk || "", "build-tools", "35.0.0");
const jar =
  ANDROID_JAR || path.join(sdk || "", "platforms", "android-35", "android.jar");
const tool = (name) => path.resolve(tools, name);
const run = (cmd, args) => call(cmd, args, { stdio: "inherit" });
if (!fs.existsSync(jar))
  throw Error(
    "Set ANDROID_HOME to your Android SDK with platform 35 installed",
  );
const temp = "build";
fs.rmSync(temp, { recursive: true, force: true });
for (const d of ["classes", "gen", "dex"])
  fs.mkdirSync(temp + "/" + d, { recursive: true });
run(tool("aapt2"), ["compile", "--dir", "android/res", "-o", "build/res.zip"]);
run(tool("aapt2"), [
  "link",
  "-I",
  jar,
  "--manifest",
  "android/AndroidManifest.xml",
  "--java",
  "build/gen",
  "-A",
  "dist",
  "-o",
  "build/base.apk",
  "build/res.zip",
]);
const java = [
  "-encoding",
  "UTF-8",
  "-source",
  "8",
  "-target",
  "8",
  "-bootclasspath",
  [jar, tool("core-lambda-stubs.jar")].join(path.delimiter),
  "-d",
  "build/classes",
  "build/gen/app/familymedlog/preview/R.java",
  ...fs
    .readdirSync("android/src")
    .filter((f) => f.endsWith(".java"))
    .map((f) => "android/src/" + f),
];
if (ECJ_JAR) run("java", ["-jar", ECJ_JAR, "-proc:none", ...java]);
else run("javac", java);
const classes = "build/classes/app/familymedlog/preview";
run(tool("d8"), [
  "--lib",
  jar,
  "--min-api",
  "26",
  "--output",
  "build/dex",
  ...fs.readdirSync(classes).map((f) => classes + "/" + f),
]);
run("zip", ["-q", "-j", "build/base.apk", "build/dex/classes.dex"]);
run(tool("zipalign"), ["-f", "4", "build/base.apk", "build/aligned.apk"]);
const store =
  process.env.TEST_KEYSTORE ||
  path.join(homedir(), ".android", "family-preview.jks");
if (!fs.existsSync(store)) {
  fs.mkdirSync(path.dirname(store), { recursive: true });
  run("keytool", [
    "-genkeypair",
    "-keystore",
    store,
    "-storepass",
    "android",
    "-keypass",
    "android",
    "-alias",
    "androiddebugkey",
    "-keyalg",
    "RSA",
    "-keysize",
    "2048",
    "-validity",
    "3650",
    "-dname",
    "CN=Family Log Local Test",
  ]);
}
const apk = "build/FamilyMedLog-test.apk";
run(tool("apksigner"), [
  "sign",
  "--ks",
  store,
  "--ks-pass",
  "pass:android",
  "--out",
  apk,
  "build/aligned.apk",
]);
run(tool("apksigner"), ["verify", "--verbose", apk]);
run(tool("zipalign"), ["-c", "4", apk]);
console.log(apk);
