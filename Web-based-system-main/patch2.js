const fs = require('fs');
let code = fs.readFileSync('frontend/app.js', 'utf8');

code = code.replace(/email: data\.user\.email,[\s\S]*?farmName: data\.user\.farm_name,[\s\S]*?location: data\.user\.location,/g,
    `email: data.user.email,
        farmName: data.user.farm_name,
        location: data.user.location,
        soil_threshold: data.user.soil_threshold || 30,
        temp_threshold: data.user.temp_threshold || 75,
        harvest_threshold: data.user.harvest_threshold || 80,`
);

code = code.replace(/email: user\.email,[\s\S]*?farmName: user\.farm_name,[\s\S]*?location: user\.location,/g,
    `email: user.email,
        farmName: user.farm_name,
        location: user.location,
        soil_threshold: user.soil_threshold || 30,
        temp_threshold: user.temp_threshold || 75,
        harvest_threshold: user.harvest_threshold || 80,`
);

code = code.replace(/farmName: 'Demo Farm',\s*location: 'Kampala, Uganda',\s*\}\);/g,
    `farmName: 'Demo Farm',
    location: 'Kampala, Uganda',
    soil_threshold: 30,
    temp_threshold: 75,
    harvest_threshold: 80,
  });`
);

code = code.replace(/app\.thresholds = load\('thresh_' \+ user\.id, \{ soil: 30, temp: 75, harvest: 80 \}\);/g,
    `app.thresholds = {
    soil: user.soil_threshold || 30,
    temp: user.temp_threshold || 75,
    harvest: user.harvest_threshold || 80
  };
  $('#threshSoil') && ($('#threshSoil').value = app.thresholds.soil);
  $('#threshTemp') && ($('#threshTemp').value = app.thresholds.temp);
  $('#threshHarvest') && ($('#threshHarvest').value = app.thresholds.harvest);`
);

code = code.replace(/function saveThresholds\(\) \{[\s\S]*?app\.thresholds = \{[\s\S]*?toast\('✅ Thresholds saved'\);\n\}/g,
    `async function saveThresholds() {
  app.thresholds = {
    soil:    parseInt($('#threshSoil').value)    || 30,
    temp:    parseInt($('#threshTemp').value)    || 75,
    harvest: parseInt($('#threshHarvest').value) || 80,
  };
  if (app.token && app.user.id !== 'demo') {
    try {
      await apiRequest('/auth/me', {
        method: 'PUT',
        body: {
          soil_threshold: app.thresholds.soil,
          temp_threshold: app.thresholds.temp,
          harvest_threshold: app.thresholds.harvest
        }
      });
    } catch (e) {
      toast('❌ Failed to save thresholds to server');
      return;
    }
  } else {
    save('thresh_' + app.user.id, app.thresholds);
  }
  toast('✅ Thresholds saved');
}`
);

code = code.replace(/function saveProfile\(\) \{[\s\S]*?toast\('✅ Profile saved'\);\n\}/g,
    `async function saveProfile() {
  const name = $('#settingFarmName').value.trim();
  const loc  = $('#settingLocation').value.trim();
  if (app.user) {
    if (app.token && app.user.id !== 'demo') {
      try {
        await apiRequest('/auth/me', {
          method: 'PUT',
          body: {
            farm_name: name,
            location: loc
          }
        });
      } catch(e) {
        toast('❌ Failed to update profile');
        return;
      }
    }
    app.user.farmName = name;
    app.user.location = loc;
    save('lastUser', app.user);
    $('#sidebarFarmName').textContent = name || 'My Farm';
    $('#sidebarFarmLoc').textContent  = loc  || '—';
  }
  toast('✅ Profile saved');
}`
);

fs.writeFileSync('frontend/app.js', code);
console.log('Frontend patch applied.');
