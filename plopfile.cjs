module.exports = function (plop) {
  plop.setGenerator('rocambor', {
    description: 'Genera archivos',
    prompts: [
      {
        type: 'input',
        name: 'name',
        message: 'Nombre del módulo o pantalla:',
      },
    ],
    actions: [
      {
        type: 'add',
        path: 'src/modules/usuarios/pages/{{pascalCase name}}Page.jsx',
        templateFile: 'plop-templates/page.hbs',
      },
      {
        type: 'add',
        path: 'src/modules/usuarios/services/{{camelCase name}}.service.js',
        templateFile: 'plop-templates/service.hbs',
      },
      {
        type: 'add',
        path: 'src/modules/usuarios/models/{{camelCase name}}.model.js',
        templateFile: 'plop-templates/model.hbs',
      },
    ],
  });
};