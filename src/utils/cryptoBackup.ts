export interface EncryptedBackupEnvelope {
  format: 'madar-encrypted-backup-v1';
  algorithm: 'AES-GCM-256';
  createdAt: string;
  iv: string;
  salt: string;
  ciphertext: string;
  checksum: string;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export async function createEncryptedBackup(
  projectData: unknown,
  passphrase: string
): Promise<EncryptedBackupEnvelope> {
  const enc = new TextEncoder();
  const plainBytes = enc.encode(JSON.stringify(projectData));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase || 'madar-studio-vault-default'),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  );

  const encryptedBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plainBytes);
  const hashBuf = await crypto.subtle.digest('SHA-256', encryptedBuf);
  const hashHex = Array.from(new Uint8Array(hashBuf))
    .slice(0, 6)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return {
    format: 'madar-encrypted-backup-v1',
    algorithm: 'AES-GCM-256',
    createdAt: new Date().toISOString(),
    iv: bytesToBase64(iv),
    salt: bytesToBase64(salt),
    ciphertext: bytesToBase64(new Uint8Array(encryptedBuf)),
    checksum: `sha256:${hashHex}`,
  };
}

export function downloadJsonFile(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
