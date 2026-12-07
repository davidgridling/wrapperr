// The Seerr admin page: the connection. The cards and their wording are on
// the Customization page.

function loadAdminPage() {

    topFunction();

    var html = adminPageHeaderHtml();

    html += '<form id="set_seerr_form">';

    html += '<div class="form-group newline">';
    html += '<hr data-title="Connection">';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += '<div class="warning">Seerr needs an API key of an admin account (Seerr: Settings, General). Requests are matched to the user by Plex account with Plex Auth, and by email without it.</div>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="seerr_enabled" title="Adds the request section to the wrapped pages of people who made requests.">Use Seerr:<br>';
    html += '<input type="checkbox" class="form-control" id="seerr_enabled" ' + (seerr.seerr_enabled ? 'checked ' : '') + '/></label>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="seerr_apikey" title="A saved key is hidden; leave it unchanged to keep it. It must be re-entered if the IP, port, URL base or HTTPS setting changes.">Seerr API key:</label>';
    // The server only sends a placeholder for a saved key. "new-password" stops browsers autofilling the admin password here.
    html += '<input type="password" class="form-control" id="seerr_apikey" value="' + escapeHtml(seerr.seerr_apikey || '') + '" autocomplete="new-password" placeholder="" /><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="seerr_ip" title="The IP address or domain that connects to Seerr. No subfolders, as this is another setting.">IP or domain for Seerr connection:</label>';
    html += '<input type="text" class="form-control" id="seerr_ip" value="' + escapeHtml(seerr.seerr_ip || '') + '" placeholder="" /><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="seerr_port" title="The port Seerr uses for connections. 5055 by default, or 443 if a domain is used.">Port for Seerr:</label>';
    html += '<input type="number" class="form-control" id="seerr_port" value="' + escapeHtml(seerr.seerr_port || 5055) + '" placeholder="" /><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="seerr_root" title="Subfolder for Seerr, no slashes needed at the beginning or end.">Seerr URL base: (Optional)</label>';
    html += '<input type="text" class="form-control" id="seerr_root" value="' + escapeHtml(seerr.seerr_root || '') + '" autocomplete="off" placeholder="" /><br>';
    html += '</div>';

    html += '<div class="form-group">';
    html += '<label for="seerr_https" title="Enable if your connection uses HTTPS.">Use HTTPS:</label>';
    html += '<input type="checkbox" class="form-control" id="seerr_https" ' + (seerr.seerr_https ? 'checked ' : '') + '/><br>';
    html += '</div>';

    html += '<div class="form-group newline">';
    html += buttonHtml({label: "Test Seerr connection", icon: "synchronize.svg", id: "test_seerr_connection", action: "test_seerr_connection", type: "button", className: "btn-neutral"});
    html += '</div>';
    html += adminFormMessageHtml('test_seerr_connection_message');

    html += adminFormMessageHtml('seerr_message');

    html += '<div class="form-group newline">';
    html += buttonHtml({label: "Save", icon: "done.svg", id: "set_seerr_form_button", action: "set_seerr_settings", type: "submit"});
    html += '</div>';

    html += '</form>';

    adminRender(html);
}

// seerrFormValues reads the connection fields.
function seerrFormValues() {
    return {
        "seerr_enabled": document.getElementById('seerr_enabled').checked,
        "seerr_apikey": document.getElementById('seerr_apikey').value,
        "seerr_ip": document.getElementById('seerr_ip').value.trim(),
        "seerr_port": parseInt(document.getElementById('seerr_port').value) || 0,
        "seerr_root": document.getElementById('seerr_root').value.trim(),
        "seerr_https": document.getElementById('seerr_https').checked
    };
}

// seerrPost sends a JSON body to the API and calls done with the parsed reply
// (or null when the reply could not be read).
function seerrPost(path, body, done) {
    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
        if (this.readyState == 4) {
            var result = null;
            try {
                result = JSON.parse(this.responseText);
            } catch(error) {
                console.log('Failed to parse API response.');
            }
            done(result);
        }
    };
    xhttp.withCredentials = true;
    xhttp.open("post", api_url + path);
    xhttp.setRequestHeader("Content-Type", "application/json;charset=UTF-8");
    xhttp.send(JSON.stringify(body));
}

function set_seerr_settings() {
    var connection = seerrFormValues();

    if(connection.seerr_enabled && (connection.seerr_apikey === '' || connection.seerr_ip === '' || connection.seerr_port === 0)) {
        showFormMessage('seerr_message', 'The API key, IP and port are required to use Seerr.', 'error');
        return;
    }

    setButtonEnabled('set_seerr_form_button', false);
    seerrPost('set/config', {
        "data_type": "seerr_config",
        "seerr_config": connection,
        "tautulli_config": [],
        "wrapperr_data": {},
        "wrapperr_customize": {}
    }, function(result) {
        if(result === null) {
            showFormMessage('seerr_message', 'Failed to parse API response.', 'error');
        } else if(result.error) {
            showFormMessage('seerr_message', result.error, 'error');
        } else {
            AdminPageRedirect();
            return;
        }
        setButtonEnabled('set_seerr_form_button', true);
    });
}

// setSeerrTestResult colours the test button (STYLE_GUIDE.md §5.2) and shows
// the reason under it. state: "neutral", "success" or "failure".
function setSeerrTestResult(state, text) {
    var button = document.getElementById('test_seerr_connection');
    button.classList.remove('btn-neutral', 'btn-success', 'btn-failure');
    button.classList.add('btn-' + state);
    showFormMessage('test_seerr_connection_message', text || '', state === 'failure' ? 'error' : 'success');
}

function test_seerr_connection() {
    setButtonEnabled('test_seerr_connection', false);
    setSeerrTestResult('neutral', '');

    seerrPost('get/seerr-connection', seerrFormValues(), function(result) {
        setButtonEnabled('test_seerr_connection', true);
        if(result === null) {
            setSeerrTestResult('failure', 'The API response could not be read.');
        } else if(result.error) {
            setSeerrTestResult('failure', result.error);
        } else if(result.data) {
            setSeerrTestResult('success', 'Connected to Seerr.');
        } else {
            setSeerrTestResult('failure', 'Could not connect to Seerr. Check the IP, port, URL base, HTTPS setting and API key.');
        }
    });
}

registerActions({
    set_seerr_settings: function() { set_seerr_settings(); },
    test_seerr_connection: function() { test_seerr_connection(); }
});
