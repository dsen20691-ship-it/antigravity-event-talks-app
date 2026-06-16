from flask import Flask, render_template, jsonify
import urllib.request
import xml.etree.ElementTree as ET
import re
import html
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

def get_plain_text(html_content):
    # Remove HTML tags
    text = re.sub(r'<[^>]+>', '', html_content)
    # Unescape HTML entities
    text = html.unescape(text)
    # Normalize whitespaces
    text = re.sub(r'\s+', ' ', text).strip()
    return text

def fetch_and_parse_feed():
    try:
        # Request XML feed with a user-agent to avoid potential bot blocking
        req = urllib.request.Request(
            FEED_URL, 
            headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
        )
        with urllib.request.urlopen(req) as response:
            xml_data = response.read()
        
        # Parse Atom Feed XML
        root = ET.fromstring(xml_data)
        
        # Atom Namespace
        ns = {'atom': 'http://www.w3.org/2005/Atom'}
        
        updates = []
        
        # Iterate over entry elements
        for entry in root.findall('atom:entry', ns):
            date_str = entry.find('atom:title', ns).text.strip()
            updated_time = entry.find('atom:updated', ns).text.strip()
            
            link_elem = entry.find('atom:link', ns)
            link = link_elem.attrib.get('href', '') if link_elem is not None else ''
            
            content_elem = entry.find('atom:content', ns)
            content_html = content_elem.text if content_elem is not None else ''
            
            if not content_html:
                continue
                
            # Split the HTML content by <h3> elements to separate multiple updates in one day
            parts = re.split(r'<h3>(.*?)</h3>', content_html)
            
            # If there are no <h3> tags, treat the whole content as one Update
            if len(parts) <= 1:
                plain_text = get_plain_text(content_html)
                updates.append({
                    'id': f"{updated_time}-0",
                    'date': date_str,
                    'timestamp': updated_time,
                    'type': 'Update',
                    'html': content_html,
                    'text': plain_text,
                    'link': link
                })
            else:
                # parts[0] is text before first <h3>, parts[1] is 1st type, parts[2] is 1st html content, etc.
                update_idx = 0
                for i in range(1, len(parts), 2):
                    if i + 1 < len(parts):
                        type_name = parts[i].strip()
                        update_content_html = parts[i+1].strip()
                        plain_text = get_plain_text(update_content_html)
                        
                        updates.append({
                            'id': f"{updated_time}-{update_idx}",
                            'date': date_str,
                            'timestamp': updated_time,
                            'type': type_name,
                            'html': update_content_html,
                            'text': plain_text,
                            'link': link
                        })
                        update_idx += 1
                        
        logger.info(f"Successfully fetched and parsed {len(updates)} updates.")
        return updates, None
    except Exception as e:
        logger.error(f"Error fetching/parsing feed: {str(e)}")
        return [], str(e)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/updates')
def get_updates():
    updates, error = fetch_and_parse_feed()
    if error:
        return jsonify({'success': False, 'error': error}), 500
    return jsonify({'success': True, 'updates': updates})

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=True)
