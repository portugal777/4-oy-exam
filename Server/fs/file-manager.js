const fs = require('fs').promises;
const path = require('path');

const read_file = async (file_name) => {
  const filePath = path.join(__dirname, '..', 'data', file_name);
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
};

const write_file = async (file_name, data) => {
  const filePath = path.join(__dirname, '..', 'data', file_name);
  await fs.writeFile(filePath, JSON.stringify(data, null, 4));
};

const readJSON = async (filePath) => {
  const absolutePath = path.join(__dirname, '..', filePath);
  try {
    const data = await fs.readFile(absolutePath, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
};

const writeJSON = async (filePath, data) => {
  const absolutePath = path.join(__dirname, '..', filePath);
  await fs.writeFile(absolutePath, JSON.stringify(data, null, 4));
};

module.exports = {
  read_file,
  write_file,
  readJSON,
  writeJSON
};
