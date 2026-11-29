import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const modelDirectory = path.join(root, 'api/_byte_model');
const expected = {
  'config.json': [1595, 'e7c42f0d9ebb5f6c42638661e4b55fa3a779ba08048d0de946d179ff2755f47b'],
  'decoder_model_merged_int8.onnx': [59223656, 'a6904917c00588349f11ef2e3196788eb0f699f549889c295c90225f19977974'],
  'encoder_model_int8.onnx': [35720521, '691c4b521a2aad8ff0d1a94e578f507bbfb7b3d939b5b4d233c4a8043a2388dc'],
  'generation_config.json': [142, 'f1736adb29548dbb11f50e66a60d91b9639dbd24a3ccf9defd5df068f80538ab'],
  'quantize_config.json': [310, '9b60b5877b9a1687b5cddbc06124a974cb7536af9dbf5295279bf73c3823170c'],
  'special_tokens_map.json': [2543, '7a1985a994c41886db38c719d2a3d2f40606663cc19d7c5d6a85d349320e06d2'],
  'tokenizer.json': [2422234, '4d4b21a8cc7c0407dafd8ac6215269cd05c8e49a521c3580479b567879526160'],
  'tokenizer_config.json': [20830, '26c1243c486c113e7017520b95ef2e82a7fc64d2b79f857759b4d51de0fb8b70'],
};

let totalBytes = 0;
const failures = [];
for (const [filename, [expectedBytes, expectedHash]] of Object.entries(expected)) {
  const filenamePath = path.join(modelDirectory, filename);
  if (!fs.existsSync(filenamePath)) {
    failures.push(`${filename}: missing`);
    continue;
  }
  const bytes = fs.readFileSync(filenamePath);
  const actualHash = createHash('sha256').update(bytes).digest('hex');
  if (bytes.length !== expectedBytes) failures.push(`${filename}: expected ${expectedBytes} bytes, found ${bytes.length}`);
  if (actualHash !== expectedHash) failures.push(`${filename}: SHA-256 mismatch`);
  totalBytes += bytes.length;
}

const publicRoot = path.join(root, 'public');
const runtimeRoot = path.join(root, 'api/_byte_runtime');
const runtimeBytes = fs.readFileSync(path.join(runtimeRoot, 'libonnxruntime.so.1.23.2'));
if (runtimeBytes.length !== 22326072 || createHash('sha256').update(runtimeBytes).digest('hex') !== '718c3fb0785d5ea06061b92c32ce4ad35be1bd4c71ae6192efe06f1ab21f0f8a') {
  failures.push('ONNX Runtime: size or SHA-256 mismatch');
}
for (const filename of ['decoder_model_merged_int8.onnx', 'encoder_model_int8.onnx']) {
  if (fs.existsSync(path.join(publicRoot, filename))) failures.push(`${filename}: model weight must not be in public/`);
}

if (failures.length) {
  console.error(`BYTE MODEL VALIDATION FAILED\n${failures.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`BYTE MODEL VALIDATION PASSED\nFiles verified: ${Object.keys(expected).length}\nTotal bytes: ${totalBytes}\nGit LFS: verify with git lfs ls-files`);
}
