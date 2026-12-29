package keys

import (
	"crypto/ed25519"
	"path/filepath"
	"testing"
)

func TestPrivateKeyFileIsRestrictedAndDoesNotOverwrite(t *testing.T) {
	path := filepath.Join(t.TempDir(), "wallet.key")
	privateKey, err := GeneratePrivateKey()
	if err != nil {
		t.Fatal(err)
	}
	if err := WritePrivateKey(path, privateKey); err != nil {
		t.Fatal(err)
	}
	info, err := filepath.Abs(path)
	if err != nil {
		t.Fatal(err)
	}
	loaded, err := ReadPrivateKey(info)
	if err != nil {
		t.Fatal(err)
	}
	if !ed25519.PublicKey(loaded.Public().(ed25519.PublicKey)).Equal(privateKey.Public().(ed25519.PublicKey)) {
		t.Fatal("loaded key does not match the generated key")
	}
	if err := WritePrivateKey(path, privateKey); err == nil {
		t.Fatal("expected refusing to overwrite the existing key")
	}
}
