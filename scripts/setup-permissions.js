const { exec } = require('child_process');

const setupScript = `
const strapi = require('@strapi/strapi');

async function run() {
  await strapi().load();
  
  const roles = await strapi.query('plugin::users-permissions.role').findMany();
  console.log('现有角色:', roles.map(r => ({ id: r.id, name: r.name, type: r.type })));
  
  const users = await strapi.query('plugin::users-permissions.user').findMany();
  console.log('现有用户:', users.map(u => ({ id: u.id, email: u.email, username: u.username })));
  
  if (users.length === 0) {
    console.log('没有找到用户，请先创建管理员用户');
    process.exit(0);
  }
  
  let adminRole = roles.find(r => r.type === 'admin');
  if (!adminRole) {
    adminRole = await strapi.query('plugin::users-permissions.role').create({
      data: {
        name: 'Super Admin',
        type: 'admin',
        permissions: []
      }
    });
    console.log('创建了管理员角色:', adminRole.id);
  }
  
  const allPermissions = await strapi.query('plugin::users-permissions.permission').findMany();
  const adminPermissions = allPermissions.map(p => p.id);
  
  await strapi.query('plugin::users-permissions.role').update({
    where: { id: adminRole.id },
    data: {
      permissions: adminPermissions.map(id => ({ id }))
    }
  });
  
  for (const user of users) {
    await strapi.query('plugin::users-permissions.user').update({
      where: { id: user.id },
      data: {
        role: adminRole.id,
        pointBalance: 10000,
        userLevel: 10,
        memberStatus: 'vip-plus',
        distributionLevel: 2,
        invitationCode: generateCode()
      }
    });
    console.log(\`用户 \${user.email} 已配置最高权限\`);
  }
  
  console.log('配置完成!');
  process.exit(0);
}

function generateCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
`;

require('fs').writeFileSync('./scripts/temp-setup.js', setupScript);

exec('node scripts/temp-setup.js', { cwd: __dirname + '/..' }, (error, stdout, stderr) => {
  if (error) {
    console.error(`执行错误: ${error}`);
    return;
  }
  console.log(stdout);
  if (stderr) console.error(stderr);
  require('fs').unlinkSync('./scripts/temp-setup.js');
});