const strapi = require('@strapi/strapi');

async function setupAdmin() {
  await strapi().load();
  
  const adminRole = await strapi.query('plugin::users-permissions.role').findOne({
    where: { type: 'admin' }
  });
  
  if (!adminRole) {
    console.log('未找到管理员角色');
    return;
  }
  
  const users = await strapi.query('plugin::users-permissions.user').findMany();
  
  for (const user of users) {
    await strapi.query('plugin::users-permissions.user').update({
      where: { id: user.id },
      data: {
        role: adminRole.id,
        pointBalance: 10000,
        userLevel: 10,
        memberStatus: 'vip-plus',
        distributionLevel: 2,
        invitationCode: generateInvitationCode()
      }
    });
    
    console.log(`已将用户 ${user.email} 配置为最高权限`);
  }
  
  console.log('所有用户权限配置完成');
}

function generateInvitationCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

setupAdmin().catch(console.error);