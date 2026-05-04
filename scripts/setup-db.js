const { Client } = require('pg');

const client = new Client({
  host: 'localhost',
  port: 5432,
  database: 'strapi_new',
  user: 'postgres',
  password: 'admin'
});

async function run() {
  await client.connect();
  
  const adminUserResult = await client.query('SELECT id, email, username FROM admin_users');
  console.log('管理员用户:', adminUserResult.rows);
  
  const adminRoleResult = await client.query('SELECT id, name, code FROM admin_roles');
  console.log('管理员角色:', adminRoleResult.rows);
  
  if (adminUserResult.rows.length === 0) {
    console.log('没有找到管理员用户，请先通过后台创建');
    await client.end();
    return;
  }
  
  let adminRoleId = null;
  
  if (adminRoleResult.rows.length > 0) {
    const superAdmin = adminRoleResult.rows.find(r => r.code === 'strapi-super-admin');
    if (superAdmin) {
      adminRoleId = superAdmin.id;
      console.log('找到超级管理员角色:', superAdmin.name);
    } else {
      adminRoleId = adminRoleResult.rows[0].id;
      console.log('使用第一个管理员角色:', adminRoleResult.rows[0].name);
    }
  } else {
    const createAdminRoleResult = await client.query(
      'INSERT INTO admin_roles (name, code, created_at, updated_at) VALUES ($1, $2, NOW(), NOW()) RETURNING id',
      ['Super Admin', 'strapi-super-admin']
    );
    adminRoleId = createAdminRoleResult.rows[0].id;
    console.log('创建了超级管理员角色:', adminRoleId);
  }
  
  const permissionResult = await client.query('SELECT id FROM admin_permissions');
  const permissionIds = permissionResult.rows.map(p => p.id);
  console.log('管理员权限数量:', permissionIds.length);
  
  const lnkColumns = await client.query(
    "SELECT column_name FROM information_schema.columns WHERE table_name = 'admin_users_roles_lnk'"
  );
  const userRoleFields = lnkColumns.rows.map(r => r.column_name);
  console.log('用户角色关联字段:', userRoleFields);
  
  if (userRoleFields.includes('user_id') && userRoleFields.includes('role_id')) {
    await client.query('DELETE FROM admin_users_roles_lnk');
    
    for (const adminUser of adminUserResult.rows) {
      await client.query(
        'INSERT INTO admin_users_roles_lnk (user_id, role_id) VALUES ($1, $2)',
        [adminUser.id, adminRoleId]
      );
      console.log(`管理员用户 ${adminUser.email} 已分配管理员角色`);
    }
  }
  
  await client.query('DELETE FROM admin_permissions_role_lnk WHERE role_id = $1', [adminRoleId]);
  
  for (const permId of permissionIds) {
    await client.query(
      'INSERT INTO admin_permissions_role_lnk (permission_id, role_id) VALUES ($1, $2)',
      [permId, adminRoleId]
    );
  }
  console.log('已为管理员角色分配所有权限');
  
  const upRolesResult = await client.query('SELECT id, name, type FROM up_roles');
  console.log('用户权限角色:', upRolesResult.rows);
  
  let authenticatedRoleId = upRolesResult.rows.find(r => r.type === 'authenticated')?.id;
  
  if (authenticatedRoleId) {
    const upPermissionResult = await client.query('SELECT id FROM up_permissions');
    const upPermissionIds = upPermissionResult.rows.map(p => p.id);
    
    await client.query('DELETE FROM up_permissions_role_lnk WHERE role_id = $1', [authenticatedRoleId]);
    
    for (const permId of upPermissionIds) {
      await client.query(
        'INSERT INTO up_permissions_role_lnk (permission_id, role_id) VALUES ($1, $2)',
        [permId, authenticatedRoleId]
      );
    }
    console.log('已为认证用户角色分配所有权限');
  }
  
  console.log('\n=== 配置完成! ===');
  await client.end();
}

run().catch(err => {
  console.error(err);
  client.end();
});