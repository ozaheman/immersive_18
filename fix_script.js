const fs = require('fs');
function updateFile(file) {
  if(!fs.existsSync(file)) {
      console.log('File not found: ' + file);
      return;
  }
  let text = fs.readFileSync(file, 'utf8');
  // Update itemObject keys
  text = text.replace(/'C_Demolishing'\s*:\s*'\d+'/g, "'C_Demolishing' : 'G10'");
  text = text.replace(/'C_Shoring_ibeams'\s*:\s*'\d+'/g, "'C_Shoring_ibeams' : 'A2013'");
  text = text.replace(/'C_pcc'\s*:\s*'\d+'/g, "'C_pcc' : 'A103030'");
  text = text.replace(/'C_pccwaterproofing'\s*:\s*'\d+'/g, "'C_pccwaterproofing' : 'A2022'");
  text = text.replace(/'C_Waterproofing_vertical'\s*:\s*'\d+'/g, "'C_Waterproofing_vertical' : 'A202000'");
  text = text.replace(/'C_SUPERSTRUCTURE_gf'\s*:\s*'(?:26|B1010)'/g, "'C_SUPERSTRUCTURE_gf' : 'B1010'");
  text = text.replace(/'C_SUPERSTRUCTURE_ff'\s*:\s*'(?:28|B1010)'/g, "'C_SUPERSTRUCTURE_ff' : 'B1010'");
  text = text.replace(/'C_SUPERSTRUCTURE_beam_ff'\s*:\s*'(?:29|B1010)'/g, "'C_SUPERSTRUCTURE_beam_ff' : 'B1010'");
  text = text.replace(/'C_SUPERSTRUCTURE_rf'\s*:\s*'(?:30|B1020)'/g, "'C_SUPERSTRUCTURE_rf' : 'B1020'");
  text = text.replace(/'C_SUPERSTRUCTURE_beam_rf'\s*:\s*'(?:41|B1020)'/g, "'C_SUPERSTRUCTURE_beam_rf' : 'B1020'");
  text = text.replace(/'C_SUPERSTRUCTURE_urf'\s*:\s*'(?:31|B1020)'/g, "'C_SUPERSTRUCTURE_urf' : 'B1020'");
  text = text.replace(/'C_SUPERSTRUCTURE_beam_urf'\s*:\s*'(?:32|B1020)'/g, "'C_SUPERSTRUCTURE_beam_urf' : 'B1020'");
  text = text.replace(/'C_tiles_inn_basement'\s*:\s*'(?:64|C2010.10)'/g, "'C_tiles_inn_basement' : 'C2010.10'");
  text = text.replace(/'C_boundarywall_ext'\s*:\s*'(?:135|G20)'/g, "'C_boundarywall_ext' : 'G20'");
  text = text.replace(/'C_pool_ext'\s*:\s*'(?:135|E2010)'/g, "'C_pool_ext' : 'E2010'");
  text = text.replace(/'C_mep_roof'\s*:\s*'(?:156|G205800)'/g, "'C_mep_roof' : 'G205800'");
  text = text.replace(/'C_hvac_roof'\s*:\s*'(?:193|D3030)'/g, "'C_hvac_roof' : 'D3030'");

  // Fix floors in addPart calls (e.g. , '1', -> , 'f1',)
  // Since some are at the end before material string: , '1', 'concrete_pbr');
  text = text.replace(/,\s*'1',\s*'([^']+)'\)/g, ", 'f1', '$1')");
  text = text.replace(/,\s*'sub',\s*'([^']+)'\)/g, ", 'gf', '$1')");
  text = text.replace(/,\s*'roof',\s*'([^']+)'\)/g, ", 'rf', '$1')");
  text = text.replace(/,\s*'upper_roof',\s*'([^']+)'\)/g, ", 'rf', '$1')");
  
  fs.writeFileSync(file, text);
  console.log('Updated ' + file);
}

const files = [
  'd:/Heman_desktop/Codes/office tools/v20-imm/js/bim_viewer.js',
  'd:/Heman_desktop/Codes/office tools/v20-imm/js/bim_viewerx.js',
  'd:/Heman_desktop/Codes/office tools/v20-imm/js/site_modules/bim_designer_module.js',
  'd:/Heman_desktop/Codes/office tools/v20-imm/js/site_modules/Bim_model_sample_villa.js'
];
files.forEach(updateFile);
