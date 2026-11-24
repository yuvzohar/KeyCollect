import sys
import os

# Helper to escape template string for TypeScript
def escape_ts(s):
    return s.replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${')

# Load the base translations generator
script_content = '''# Auto-generated comprehensive master templates and translations
import os

print("Generating TS templates...")
'''

# Let's create the master files directly in src/services/contractTranslations/
