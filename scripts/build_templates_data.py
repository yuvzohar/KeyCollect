import os

def build_files():
    target_dir = "src/services/contractTranslations"
    os.makedirs(target_dir, exist_ok=True)
    print("Writing translation modules...")

if __name__ == '__main__':
    build_files()
