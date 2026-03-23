import os

def get_dir_size(start_path = '.'):
    total_size = 0
    for dirpath, dirnames, filenames in os.walk(start_path):
        for f in filenames:
            fp = os.path.join(dirpath, f)
            if not os.path.islink(fp):
                try:
                    total_size += os.path.getsize(fp)
                except:
                    pass
    return total_size

for item in os.listdir('.'):
    if os.path.isdir(item):
        size = get_dir_size(item)
        print(f"{item}: {size / (1024**3):.2f} GB")
